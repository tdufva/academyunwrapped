import { drawHero, drawStory } from "./art.mjs";
import {
  activeRecords, categories, formatDate, formatNumber, helsinkiToday, periodFor, totalsFor,
  weekdaysBetween, workFields, workSummary, yearCards,
} from "./model.mjs";
import { downloadVideo, recordCards, videoOptions } from "./video.mjs";

const $ = id => document.getElementById(id);
const today = helsinkiToday();
const currentYear = Number(today.slice(0, 4));
const workForm = $("work-form");
const addForm = $("add-record");
const yearField = $("year");
const noMotion = matchMedia("(prefers-reduced-motion: reduce)");
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
const storeKey = "academyunwrapped-v1";
const profile = "Tomi Slotte Dufva";

let saved;
try {
  saved = JSON.parse(localStorage.getItem(storeKey) ?? "{}") ?? {};
} catch {
  saved = {};
}
let year = Number.isInteger(saved.year) && saved.year >= 2000 && saved.year <= currentYear ? saved.year : currentYear;
const byYear = saved.byYear ?? {};
let source = null;
let sourceFailed = false;
let activeStep = 0;
let storyFrame = 0;
let cardIndex = 0;
let cards = [];
let exportJob = null;

function yearData() {
  return byYear[year] ??= { work: {}, additions: [], excluded: [] };
}

function persist() {
  try {
    localStorage.setItem(storeKey, JSON.stringify({ year, byYear }));
  } catch {
    // All values remain usable in memory if the browser blocks storage.
  }
}

function selectedRecords() {
  const { additions, excluded } = yearData();
  const records = activeRecords(source?.records ?? [], periodFor(year, today));
  return [...records, ...additions].filter(record => !excluded.includes(record.id));
}

function researchPanel() {
  const { excluded, additions } = yearData();
  const initial = activeRecords(source?.records ?? [], periodFor(year, today));
  const totals = totalsFor(selectedRecords());
  $("research-counts").replaceChildren(...Object.entries(categories).map(([category, label]) => {
    const tile = document.createElement("div");
    tile.className = "metric";
    const number = document.createElement("strong");
    number.textContent = source == null && totals[category] === 0 ? "–" : formatNumber(totals[category]);
    const caption = document.createElement("span");
    caption.textContent = label;
    tile.append(number, caption);
    return tile;
  }));

  const snapshot = source?.years?.[year];
  let note = "Ladataan lähdetietoja…";
  if (sourceFailed) note = "Aallon poimintaa ei saatu ladattua. Voit lisätä merkinnät käsin.";
  else if (snapshot) {
    const date = formatDate(snapshot.checked);
    note = snapshot.complete ? `Vuodelle ${year} päivätyt julkisen Aallon profiilin merkinnät tarkistettu ${date}. Mukana on myös täydentäviä julkisia lähteitä.`
      : `Lähteet tarkistettu ${date}. Mukana on Aallon merkintöjä ja täydentäviä julkisia lähteitä. Portaalin koko listaa ei voitu varmistaa.`;
  } else if (source) note = "Tälle vuodelle ei ole valmista Aallon poimintaa. Voit lisätä merkinnät.";
  $("source-note").textContent = note;

  $("records").replaceChildren(...[...initial, ...additions].map(record => {
    const line = document.createElement("li");
    const detail = document.createElement("span");
    const title = document.createElement(record.url ? "a" : "span");
    title.textContent = record.title;
    if (record.url) {
      title.href = record.url;
      title.target = "_blank";
      title.rel = "noopener noreferrer";
    }
    const metadata = document.createElement("small");
    const date = record.date?.length === 10 ? formatDate(record.date) : record.date;
    metadata.textContent = [categories[record.category], record.type, date].filter(Boolean).join(" · ");
    detail.append(title, metadata);
    const include = document.createElement("input");
    include.type = "checkbox";
    include.checked = !excluded.includes(record.id);
    include.setAttribute("aria-label", `Sisällytä: ${record.title}`);
    include.addEventListener("change", () => {
      yearData().excluded = include.checked ? excluded.filter(id => id !== record.id) : [...excluded, record.id];
      persist();
      researchPanel();
      [...$("records").querySelectorAll('input[type="checkbox"]')].find(input =>
        input.getAttribute("aria-label") === include.getAttribute("aria-label"))?.focus();
    });
    line.append(include, detail);
    if (!record.url) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-record";
      remove.textContent = "Poista";
      remove.setAttribute("aria-label", `Poista: ${record.title}`);
      remove.addEventListener("click", () => {
        const values = yearData();
        values.additions = values.additions.filter(item => item.id !== record.id);
        values.excluded = values.excluded.filter(id => id !== record.id);
        persist();
        researchPanel();
        $("add-details").querySelector("summary").focus();
      });
      line.append(remove);
    }
    return line;
  }));
  if (!$("records").childElementCount) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Ei merkintöjä.";
    $("records").append(empty);
  }
}

function renderWork() {
  const period = periodFor(year, today);
  const { work } = yearData();
  const { officeDays, emailHours } = workSummary(period, work);
  $("work-period").textContent = `${formatDate(period.start)}–${formatDate(period.end)}`;
  $("vacation-weeks").hidden = !work.vacation;
  workForm.elements.weeks.disabled = !work.vacation;
  workForm.elements.weeks.required = Boolean(work.vacation);
  workForm.elements.weeks.max = weekdaysBetween(period.start, period.end) / 5;
  $("workdays").textContent = formatNumber(officeDays);
  $("email-total").textContent = emailHours == null ? "–" : `${formatNumber(emailHours)} h`;
}

function populateWork() {
  const { work } = yearData();
  for (const name of workFields) workForm.elements[name].value = work[name] ?? "";
  workForm.elements.vacation.value = work.vacation ? "yes" : "no";
  renderWork();
}

function readWork() {
  const work = { vacation: workForm.elements.vacation.value === "yes" };
  for (const name of workFields) {
    const input = workForm.elements[name];
    if (input.value !== "" && input.validity.valid) work[name] = input.valueAsNumber;
  }
  yearData().work = work;
  persist();
  renderWork();
}

function setYear() {
  if (!yearField.reportValidity()) {
    yearField.value = year;
    return;
  }
  if (year === yearField.valueAsNumber) return;
  year = yearField.valueAsNumber;
  $("hero-year").textContent = year;
  persist();
  researchPanel();
  populateWork();
  cardIndex = 0;
  if (activeStep === 2) renderStory();
}

function setStep(step, focus = false) {
  if (activeStep === 1 && step === 2 && !workForm.reportValidity()) return false;
  activeStep = step;
  tabs.forEach((tab, index) => {
    tab.setAttribute("aria-selected", String(index === step));
    tab.tabIndex = index === step ? 0 : -1;
    panels[index].hidden = index !== step;
  });
  if (focus) tabs[step].focus({ preventScroll: true });
  if (step === 2) renderStory();
  else cancelAnimationFrame(storyFrame);
  return true;
}

function renderStory() {
  const period = periodFor(year, today);
  const { work } = yearData();
  cards = yearCards({ year, records: selectedRecords(), name: profile, work, period });
  cardIndex = Math.min(cardIndex, cards.length - 1);
  const types = videoOptions();
  const notes = [];
  if (source?.years?.[year]?.complete === false) notes.push("Tutkimuskortit perustuvat tarkistettuun poimintaan julkisista lähteistä.");
  if (!workFields.some(key => key !== "weeks" && work[key] != null)) {
    notes.push("Opetuksen ja työarjen kortit ilmestyvät, kun täydennät luvut.");
  }
  if (!types.length) notes.push("Tämä selain tukee esikatselua. Videovientiä varten avaa sivu toisella selaimella.");
  else if (!types.some(type => type.startsWith("video/mp4"))) notes.push("Tässä selaimessa vienti on WebM-muotoinen. Saat Instagram-MP4:n avaamalla sivun MP4-vientiä tukevassa selaimessa.");
  $("story-note").textContent = notes.join(" ");
  $("card-picker").replaceChildren(...cards.map((card, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = card.label;
    button.addEventListener("click", () => selectCard(index));
    return button;
  }));
  $("download-card").disabled = !types.length || Boolean(exportJob);
  $("download-all").disabled = !types.length || Boolean(exportJob);
  selectCard(cardIndex);
}

function selectCard(index) {
  cardIndex = index;
  const card = cards[index];
  const canvas = $("story-canvas");
  const description = [card.heading, card.value, card.units, card.byline, ...((card.rows ?? []).map(row => row.join(" "))), card.highlight];
  canvas.setAttribute("aria-label", description.filter(Boolean).join(". "));
  $("card-position").textContent = `${index + 1} / ${cards.length}`;
  $("previous-card").disabled = index === 0;
  $("next-card").disabled = index === cards.length - 1;
  Array.from($("card-picker").children).forEach((button, position) => {
    button.setAttribute("aria-pressed", String(position === index));
  });
  cancelAnimationFrame(storyFrame);
  const started = performance.now();
  function paint(now) {
    drawStory(canvas, card, noMotion.matches ? 1000 : now - started, { index, length: cards.length, year });
    if (!noMotion.matches && activeStep === 2 && !exportJob) storyFrame = requestAnimationFrame(paint);
  }
  paint(started);
}

async function startExport(all) {
  if (exportJob || !cards.length) return;
  const controller = new AbortController();
  exportJob = controller;
  const videoYear = year;
  const selected = all ? cards.map((card, index) => ({ card, index })) : [{ card: cards[cardIndex], index: cardIndex }];
  const exportLabel = all ? "vuosikatsaus" : selected[0].card.id;
  const progress = $("export-progress");
  const message = $("export-status");
  progress.hidden = false;
  progress.value = 0;
  message.textContent = "Luodaan videota… Pidä tämä sivu näkyvissä viennin ajan.";
  $("cancel-export").hidden = false;
  $("download-card").disabled = true;
  $("download-all").disabled = true;
  cancelAnimationFrame(storyFrame);
  try {
    const { blob, extension } = await recordCards({
      selection: selected, year: videoYear, length: cards.length, signal: controller.signal,
      progress: value => { progress.value = value; },
    });
    downloadVideo(blob, `academyunwrapped-${videoYear}-${exportLabel}.${extension}`);
    message.textContent = extension === "mp4" ? "MP4 on valmis ja lataus käynnistyi." :
      "WebM on valmis ja lataus käynnistyi. Instagramia varten vie MP4 toisessa selaimessa.";
  } catch (error) {
    message.textContent = controller.signal.aborted ? "Vienti peruttu." : error.message;
  } finally {
    exportJob = null;
    progress.hidden = true;
    $("cancel-export").hidden = true;
    if (activeStep === 2) renderStory();
  }
}

yearField.max = currentYear;
yearField.value = year;
yearField.required = true;
$("hero-year").textContent = year;
yearField.addEventListener("change", setYear);
for (const [value, label] of Object.entries(categories)) $("category-select").add(new Option(label, value));

addForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = addForm.elements.title.value.trim();
  if (!title) return;
  yearData().additions.push({ id: crypto.randomUUID(), date: String(year), category: addForm.elements.category.value, title, type: "Oma lisäys" });
  persist();
  addForm.reset();
  $("records").closest("details").open = true;
  researchPanel();
});

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => setStep(index));
  tab.addEventListener("keydown", event => {
    const targets = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (event.key in targets) {
      event.preventDefault();
      setStep(targets[event.key], true);
    }
  });
});
for (const jump of document.querySelectorAll("[data-jump]")) {
  jump.addEventListener("click", event => {
    if (!setStep(Number(jump.dataset.jump), true)) event.preventDefault();
  });
}
document.querySelector("[data-step]").addEventListener("click", () => setStep(1, true));
workForm.addEventListener("input", readWork);
workForm.addEventListener("submit", event => {
  event.preventDefault();
  setStep(2, true);
});
$("previous-card").addEventListener("click", () => selectCard(cardIndex - 1));
$("next-card").addEventListener("click", () => selectCard(cardIndex + 1));
$("download-card").addEventListener("click", () => startExport(false));
$("download-all").addEventListener("click", () => startExport(true));
$("cancel-export").addEventListener("click", () => exportJob?.abort());

const hero = $("hero-art");
drawHero(hero, 0);
let heroVisible = false;
let heroFrame = 0;
function animateHero(now) {
  drawHero(hero, now / 1000);
  heroFrame = requestAnimationFrame(animateHero);
}
function setHeroAnimation() {
  cancelAnimationFrame(heroFrame);
  if (heroVisible && !noMotion.matches) heroFrame = requestAnimationFrame(animateHero);
}
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  setHeroAnimation();
}).observe(hero);
noMotion.addEventListener("change", () => {
  setHeroAnimation();
  if (activeStep === 2) selectCard(cardIndex);
});

populateWork();
researchPanel();
try {
  const response = await fetch("./data/aalto.json");
  if (!response.ok) throw new Error("Aalto snapshot unavailable");
  source = await response.json();
} catch {
  sourceFailed = true;
}
researchPanel();
if (activeStep === 2) renderStory();
