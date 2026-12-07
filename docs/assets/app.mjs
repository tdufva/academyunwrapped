import { drawHero, drawStory } from "./art.mjs?v=12";
import { formatDate, formatNumber, languages, t } from "./i18n.mjs?v=16";
import { yearCards } from "./deck.mjs?v=16";
import { humorAnswer, humorChoices, humorGroups, humorQuestions } from "./humor.mjs?v=15";
import {
  activeRecords, categories, helsinkiToday, periodFor, totalsFor, workLevel, workScales,
} from "./model.mjs?v=10";
import {
  fetchAaltoSnapshot, fetchOrcidWorks, fetchPublications, mergeResearch, parseAaltoFile, profileQuery, profileUrl, searchProfiles, tomi,
} from "./profiles.mjs?v=16";
import { canShareMedia, downloadMedia, recordCards, renderInstagramStory, videoOptions } from "./video.mjs?v=12";

const $ = id => document.getElementById(id);
const today = helsinkiToday();
const currentYear = Number(today.slice(0, 4));
const workForm = $("work-form");
const addForm = $("add-record");
const yearField = $("year");
const noMotion = matchMedia("(prefers-reduced-motion: reduce)");
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
const exportPanels = ["instagram", "video"];
const storeKey = "academyunwrapped-v2";
const text = (key, values) => t(language, key, values);

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function randomSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0];
}

const saved = readStorage(storeKey);
const previous = readStorage("academyunwrapped-v1");
const defaultsToTomi = !Object.hasOwn(saved, "profile") && Object.keys(previous.byYear ?? {}).length > 0;
const profiles = saved.profiles ?? (defaultsToTomi ? { [tomi.key]: { years: previous.byYear, imports: [] } } : {});
let profile = saved.profile ?? (defaultsToTomi ? tomi : null);
if (profile?.key === tomi.key) profile = tomi;
let year = [saved.year, previous.year].find(value => Number.isInteger(value) && value >= 2000 && value <= currentYear) ?? currentYear;
let language = languages.includes(saved.language) ? saved.language : "fi";
let cardLanguage = ["ui", "mix", ...languages].includes(saved.cardLanguage) ? saved.cardLanguage : "ui";
let mixed = [...new Set((saved.mixed ?? languages).filter(value => languages.includes(value)))];
if (mixed.length < 2) mixed = [...languages];
let seed = saved.seed ?? randomSeed();
let source = null;
let snapshot = null;
let sourceController = null;
let searchController = null;
let searchState = "";
let lastQuery = "";
let nameQuery = false;
let candidates = [];
let importStatus = null;
let activeStep = 0;
let storyFrame = 0;
let cardIndex = 0;
let cards = [];
let exportJob = null;
let sharingMedia = false;
const exportedFiles = {};
const exportStatuses = {};

function profileData() {
  const key = profile?.key ?? "guest";
  return profiles[key] ??= { years: {}, imports: [] };
}

function yearData() {
  return profileData().years[year] ??= { work: {}, additions: [], excluded: [] };
}

function persist() {
  try {
    localStorage.setItem(storeKey, JSON.stringify({ profile, profiles, year, language, cardLanguage, mixed, seed }));
  } catch {
    // The current session continues to work if storage is blocked or full.
  }
}

function period() {
  return periodFor(year, today);
}

function researchRecords() {
  const imported = profileData().imports;
  const records = source?.records ?? [];
  return activeRecords(source?.mode === "sourceSnapshot" ? mergeResearch(records, imported) : mergeResearch(imported, records), period());
}

function selectedRecords() {
  const { additions, excluded } = yearData();
  return [...researchRecords(), ...additions].filter(record => !excluded.includes(record.id));
}

function renderTranslations() {
  document.documentElement.lang = language;
  $("ui-language").value = language;
  for (const node of document.querySelectorAll("[data-text]")) node.textContent = text(node.dataset.text);
  for (const node of document.querySelectorAll("[data-aria]")) node.setAttribute("aria-label", text(node.dataset.aria));
  for (const node of document.querySelectorAll("[data-placeholder]")) node.placeholder = text(node.dataset.placeholder);
  const oldCategory = $("category-select").value;
  $("category-select").replaceChildren(...categories.map(key => new Option(text(key), key)));
  $("category-select").value = categories.includes(oldCategory) ? oldCategory : categories[0];
  renderProfileResults();
  researchPanel();
  renderWork();
  renderImportStatus();
  if (activeStep === 2) renderStory();
}

function setSearchStatus(state) {
  searchState = state;
  $("profile-status").textContent = state ? text(state) : "";
}

function renderProfileResults() {
  setSearchStatus(searchState);
  const buttons = candidates.map(candidate => {
    const button = document.createElement("button");
    button.type = "button";
    const name = document.createElement("strong");
    name.textContent = candidate.name;
    const source = document.createElement("small");
    source.textContent = candidate.slug ? `Aalto · ${candidate.slug}`
      : `OpenAlex · ${candidate.author}${candidate.affiliation ? ` · Aalto ${candidate.affiliation}` : ""}`;
    button.append(name, source);
    button.addEventListener("click", () => selectProfile(candidate));
    return button;
  });
  if (lastQuery && nameQuery && searchState !== "searching") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "text-button";
    button.textContent = text("startingBlank");
    button.addEventListener("click", () => selectProfile({ key: `manual:${lastQuery.toLocaleLowerCase()}`, name: lastQuery }));
    buttons.push(button);
  }
  $("profile-results").replaceChildren(...buttons);
}

async function findProfile(event) {
  event.preventDefault();
  const query = $("profile-query").value.trim();
  if (!query) return;
  lastQuery = query;
  nameQuery = profileQuery(query).kind === "name";
  const portalQuery = new URL("https://research.aalto.fi/en/persons/");
  if (nameQuery) portalQuery.searchParams.set("search", query);
  $("portal-search").href = portalQuery.href;
  searchController?.abort();
  const controller = new AbortController();
  searchController = controller;
  candidates = [];
  searchState = "searching";
  renderProfileResults();
  const result = await searchProfiles(query, controller.signal);
  if (controller.signal.aborted) return;
  if (result.direct) {
    selectProfile(result.profiles[0]);
    return;
  }
  candidates = result.profiles;
  if (result.status) searchState = result.status;
  else if (!candidates.length) searchState = "noResults";
  else searchState = result.offline ? "searchFallback" : "candidates";
  renderProfileResults();
}

function selectProfile(next) {
  searchController?.abort();
  const known = profiles[next.key]?.profile ?? [profile, ...Object.values(profiles).map(data => data.profile)]
    .find(candidate => candidate && (
      candidate.key === next.key || next.slug && candidate.slug === next.slug
      || (!next.slug || !candidate.slug) && (
        next.author && candidate.author === next.author || next.orcid && candidate.orcid === next.orcid
      )
    ));
  const key = Object.hasOwn(profiles, next.key) ? next.key : known?.key ?? next.key;
  profile = known ? {
    ...known, ...next, key,
    slug: next.slug || known.slug,
    author: next.author || known.author,
    orcid: next.orcid || known.orcid,
  } : next;
  profileData().profile = profile;
  $("profile-query").value = next.name;
  lastQuery = "";
  searchState = "";
  candidates = [];
  importStatus = null;
  cardIndex = 0;
  persist();
  renderProfileResults();
  renderImportStatus();
  renderWork();
  refreshSource();
}

async function refreshSource() {
  sourceController?.abort();
  const controller = new AbortController();
  sourceController = controller;
  const activeProfile = profile;
  const hasSources = Boolean(activeProfile?.slug || activeProfile?.author || activeProfile?.orcid);
  snapshot = null;
  source = { mode: hasSources ? "loading" : "sourceLocal", records: [] };
  researchPanel();
  if (activeStep === 2) renderStory();
  if (!hasSources) return;

  const dates = period();
  let aaltoFailed = false;
  if (activeProfile.slug) {
    try {
      const cached = await fetchAaltoSnapshot(activeProfile.slug, controller.signal);
      if (controller.signal.aborted) return;
      snapshot = cached;
    } catch {
      if (controller.signal.aborted) return;
      aaltoFailed = true;
    }
  }
  const checked = snapshot?.years?.[dates.start.slice(0, 4)];
  const aaltoRecords = checked ? activeRecords(snapshot.records, dates) : [];
  if (checked?.complete) {
    source = { mode: "sourceSnapshot", date: checked.checked, records: aaltoRecords };
    researchPanel();
    if (activeStep === 2) renderStory();
    return;
  }

  const requests = [];
  if (activeProfile.author) requests.push(["OpenAlex", fetchPublications(activeProfile.author, dates, controller.signal)]);
  if (activeProfile.orcid) requests.push(["ORCID", fetchOrcidWorks(activeProfile.orcid, dates, controller.signal)]);
  const results = await Promise.allSettled(requests.map(([, request]) => request));
  if (controller.signal.aborted) return;
  const loaded = results.flatMap(result => result.status === "fulfilled" ? [result.value] : []);
  const providers = requests.filter((_, index) => results[index].status === "fulfilled").map(([name]) => name);
  if (checked) providers.unshift("Aalto");
  const failed = aaltoFailed || loaded.length < requests.length;
  source = {
    mode: providers.length ? "sourceLoaded" : failed ? "sourceUnavailable" : "sourceAaltoLocal",
    date: checked?.checked,
    aaltoImport: Boolean(activeProfile.slug && !checked && (providers.length || failed)),
    records: mergeResearch(aaltoRecords, ...loaded.map(data => data.records)),
    providers,
    partial: Boolean(providers.length && failed),
    limited: loaded.some(data => data.limited),
  };
  researchPanel();
  if (activeStep === 2) renderStory();
}

function researchPanel() {
  const { excluded, additions } = yearData();
  const found = researchRecords();
  const totals = totalsFor(selectedRecords());
  $("source-name").textContent = profile?.name ?? "";
  const aalto = profile?.slug && profileUrl(profile.slug);
  for (const [id, url] of [
    ["source-aalto", aalto],
    ["source-orcid", profile?.orcid && `https://orcid.org/${profile.orcid}`],
    ["source-openalex", profile?.author && `https://openalex.org/authors/${profile.author}`],
    ["import-aalto-publications", aalto && `${aalto}publications/?publicationYear=${year}`],
    ["import-aalto-activities", aalto && `${aalto}activities/?year=${year}`],
  ]) {
    const link = $(id);
    link.hidden = !url;
    if (url) link.href = url;
    else link.removeAttribute("href");
  }
  if (source?.mode === "sourceSnapshot") {
    $("source-note").textContent = text("sourceSnapshot", { date: formatDate(source.date, language) });
  } else {
    const providers = new Intl.ListFormat(language).format(source?.providers ?? []);
    $("source-note").textContent = [
      text(source?.mode ?? "sourceLocal", { providers }),
      source?.date && text("sourceAaltoChecked", { date: formatDate(source.date, language) }),
      source?.mode === "sourceLoaded" && !source.records.length && text("sourceEmpty"),
      source?.aaltoImport && text("sourceAaltoImport"),
      source?.partial && text("sourcePartial"),
      source?.limited && text("sourceLimited"),
    ].filter(Boolean).join(" ");
  }
  $("retry-source").hidden = source?.mode !== "sourceUnavailable" && !source?.partial;
  $("research-counts").replaceChildren(...categories.map(category => {
    const tile = document.createElement("div");
    tile.className = "metric";
    const number = document.createElement("strong");
    const verified = source?.mode === "sourceSnapshot"
      || category === "publication" && source?.providers?.some(provider => provider === "OpenAlex" || provider === "ORCID")
      || [...found, ...additions].some(record => record.category === category);
    number.textContent = verified ? formatNumber(totals[category], language) : "–";
    const caption = document.createElement("span");
    caption.textContent = text(category);
    tile.append(number, caption);
    return tile;
  }));

  const items = [...found, ...additions].map(record => {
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
    const date = record.date?.length === 10 ? formatDate(record.date, language) : record.date;
    const sourceName = record.source ?? (record.url ? new URL(record.url).hostname : text("own"));
    metadata.textContent = [text(record.category), sourceName, date].filter(Boolean).join(" · ");
    detail.append(title, metadata);
    const include = document.createElement("input");
    include.type = "checkbox";
    include.checked = !excluded.includes(record.id);
    include.dataset.id = record.id;
    include.setAttribute("aria-label", text("include", { title: record.title }));
    include.addEventListener("change", () => {
      yearData().excluded = include.checked ? excluded.filter(id => id !== record.id) : [...excluded, record.id];
      persist();
      researchPanel();
      [...$("records").querySelectorAll('input[type="checkbox"]')].find(input => input.dataset.id === record.id)?.focus();
    });
    line.append(include, detail);
    if (!record.url) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-record";
      remove.textContent = text("remove");
      remove.setAttribute("aria-label", text("removeNamed", { title: record.title }));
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
  });
  if (!items.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = text("empty");
    items.push(empty);
  }
  $("records").replaceChildren(...items);
}

function appendChoices(field, name, options, clearAnswer) {
  const choices = document.createElement("div");
  choices.className = "work-choices";
  for (const [index, option] of options.entries()) {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.className = "sr-only";
    radio.type = "radio";
    radio.name = name;
    radio.value = String(index + 1);
    const caption = document.createElement("span");
    caption.dataset.text = option;
    label.append(radio, caption);
    choices.append(label);
  }
  const clear = document.createElement("button");
  clear.id = `clear-${name}`;
  clear.type = "button";
  clear.className = "text-button work-clear";
  clear.dataset.text = "workClear";
  clear.hidden = true;
  clear.addEventListener("click", () => {
    clearAnswer(yearData().work);
    persist();
    renderWork();
    workForm.elements[name][0].focus();
  });
  field.append(choices, clear);
}

function buildWorkFields() {
  for (const [name, levels] of Object.entries(workScales)) {
    const field = document.createElement("fieldset");
    field.className = "work-question";
    const question = document.createElement("legend");
    question.id = `work-${name}-label`;
    question.dataset.text = name;
    field.append(question);

    if (name === "teachingLevel") {
      appendChoices(field, name, levels, work => {
        delete work.teachingLevel;
      });
    } else {
      const hint = document.createElement("p");
      hint.id = `work-${name}-hint`;
      hint.className = "work-hint";
      hint.dataset.text = `${name}Hint`;
      const answer = document.createElement("strong");
      answer.id = `work-${name}-answer`;
      answer.className = "work-answer";
      answer.setAttribute("aria-hidden", "true");
      const slider = document.createElement("input");
      slider.type = "range";
      slider.className = "work-slider";
      slider.name = name;
      slider.min = "0";
      slider.max = String(levels.length);
      slider.step = "1";
      slider.setAttribute("aria-labelledby", question.id);
      slider.setAttribute("aria-describedby", hint.id);
      const endpoints = document.createElement("div");
      endpoints.className = "work-scale";
      endpoints.setAttribute("aria-hidden", "true");
      for (const key of ["workSkip", `${name}Max`]) {
        const endpoint = document.createElement("span");
        endpoint.dataset.text = key;
        endpoints.append(endpoint);
      }
      field.append(hint, answer, slider, endpoints);
    }
    $("work-fields").append(field);
  }
}

function buildHumorFields() {
  for (const group of humorGroups) {
    const details = document.createElement("details");
    details.className = "humor-group";
    const summary = document.createElement("summary");
    const title = document.createElement("span");
    title.dataset.text = `humor-${group.id}`;
    const progress = document.createElement("span");
    progress.className = "humor-progress";
    progress.id = `humor-${group.id}-progress`;
    summary.append(title, progress);
    const questions = document.createElement("div");
    questions.className = "humor-questions";
    for (const question of group.questions) {
      const name = `humor-${question}`;
      const field = document.createElement("fieldset");
      field.className = "work-question";
      const legend = document.createElement("legend");
      legend.dataset.text = name;
      field.append(legend);
      appendChoices(field, name, humorChoices.map(choice => `${name}-${choice}`), work => {
        delete work.humor[question];
      });
      questions.append(field);
    }
    details.append(summary, questions);
    $("humor-fields").append(details);
  }
}

function renderChoices(name, selected) {
  for (const radio of workForm.elements[name]) radio.checked = Number(radio.value) === selected;
  $(`clear-${name}`).hidden = selected == null;
}

function renderWork() {
  const dates = period();
  const { work } = yearData();
  $("work-period").textContent = `${formatDate(dates.start, language)}–${formatDate(dates.end, language)}`;
  renderChoices("teachingLevel", work.teachingLevel);
  for (const group of humorGroups) {
    let count = 0;
    for (const question of group.questions) {
      const choice = humorAnswer(work, question);
      renderChoices(`humor-${question}`, choice);
      if (choice) count++;
    }
    const progress = `humor-${group.id}-progress`;
    $(progress).textContent = count ? text(progress, { count, total: group.questions.length }) : "";
  }

  for (const slider of workForm.querySelectorAll('input[type="range"]')) {
    const level = workLevel(work, slider.name);
    const answer = text(level ?? "workUnanswered");
    slider.value = level ? String(work[slider.name]) : slider.min;
    slider.setAttribute("aria-valuetext", answer);
    slider.style.setProperty("--work-fill", `${100 * slider.valueAsNumber / Number(slider.max)}%`);
    const caption = $(`work-${slider.name}-answer`);
    caption.textContent = answer;
    caption.classList.toggle("unanswered", !level);
  }
}

function readWork({ target: input }) {
  const level = Number(input.value);
  const { work } = yearData();
  if (Object.hasOwn(workScales, input.name)) {
    if (workScales[input.name][level - 1]) work[input.name] = level;
    else delete work[input.name];
  } else {
    const question = input.name.slice("humor-".length);
    if (!input.name.startsWith("humor-") || !humorQuestions.includes(question) || !humorChoices.includes(level)) return;
    (work.humor ??= {})[question] = level;
  }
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
  renderWork();
  cardIndex = 0;
  refreshSource();
}

function renderImportStatus() {
  $("import-status").textContent = importStatus ? text(importStatus.key, importStatus.values) : "";
}

async function importFiles(event) {
  const activeProfile = profile;
  const files = [...event.target.files];
  event.target.value = "";
  if (files.some(file => file.size > 5_000_000)) {
    importStatus = { key: "importOversize" };
    renderImportStatus();
    return;
  }
  const collected = [];
  if (activeProfile?.slug) {
    const results = await Promise.allSettled(files.map(async file => parseAaltoFile(await file.text(), activeProfile)));
    for (const result of results) if (result.status === "fulfilled") collected.push(...result.value);
  }
  if (activeProfile !== profile) return;
  if (collected.length) {
    const data = profileData();
    const reference = snapshot?.records ?? [];
    const before = mergeResearch(reference, data.imports).length;
    const merged = mergeResearch(reference, data.imports, collected);
    data.imports = merged.filter(record => !reference.includes(record));
    importStatus = { key: "importDone", values: { count: merged.length - before } };
    $("record-details").open = true;
    persist();
    researchPanel();
  } else {
    importStatus = { key: "importEmpty" };
  }
  renderImportStatus();
}

function setStep(step, focus = false) {
  activeStep = step;
  tabs.forEach((tab, index) => {
    tab.setAttribute("aria-selected", String(index === step));
    tab.tabIndex = index === step ? 0 : -1;
    panels[index].hidden = index !== step;
  });
  if (focus) tabs[step].focus({ preventScroll: true });
  if (step === 2) renderStory();
  else cancelAnimationFrame(storyFrame);
}

function renderStory() {
  const { work } = yearData();
  const enabledLanguages = cardLanguage === "mix" ? mixed : [cardLanguage === "ui" ? language : cardLanguage];
  cards = yearCards({ year, name: profile?.name ?? "", records: selectedRecords(), work, period: period(), enabledLanguages, seed });
  cardIndex = Math.min(cardIndex, cards.length - 1);
  const types = videoOptions();
  const notes = [];
  const hasWork = Object.entries(work).some(([key, value]) => key !== "weeks" && (Number.isFinite(value) || value === true))
    || humorQuestions.some(question => humorAnswer(work, question));
  if (!hasWork) notes.push(text("noWork"));
  if (!types.length) notes.push(text("unsupported"));
  else if (!types.some(type => type.startsWith("video/mp4"))) notes.push(text("webm"));
  $("story-note").textContent = notes.join(" ");
  $("card-language").value = cardLanguage;
  $("mix-options").hidden = cardLanguage !== "mix";
  $("shuffle").textContent = text(cardLanguage === "mix" ? "shuffleMixed" : "shuffle");
  $("assumption-note").hidden = !cards.some(card => card.style === "comparison");
  for (const checkbox of $("mix-options").querySelectorAll("input")) {
    checkbox.checked = mixed.includes(checkbox.value);
    checkbox.disabled = checkbox.checked && mixed.length === 2;
  }
  $("card-picker").replaceChildren(...cards.map((card, index) => {
    const button = document.createElement("button");
    button.type = "button";
    const name = document.createElement("span");
    name.lang = card.language;
    name.textContent = card.label;
    const tag = document.createElement("small");
    tag.textContent = card.language.toUpperCase();
    button.append(name, tag);
    button.addEventListener("click", () => selectCard(index));
    return button;
  }));
  $("mobile-card-select").replaceChildren(...cards.map((card, index) => {
    const option = new Option(`${card.label} · ${card.language.toUpperCase()}`, index);
    option.lang = card.language;
    return option;
  }));
  selectCard(cardIndex);
}

function selectCard(index) {
  cardIndex = index;
  const card = cards[index];
  const canvas = $("story-canvas");
  const rows = card.rows.map(([value, label]) => card.style === "humor" ? `${label}: ${value}` : `${value} ${label}`);
  const description = [card.heading, card.value, card.byline, ...rows,
    ...(card.entries ?? []).map(item => item.title), card.assumption, card.aside, card.kicker];
  canvas.lang = card.language;
  canvas.setAttribute("aria-label", description.filter(Boolean).map(part => /[.!?…]$/u.test(part) ? part : `${part}.`).join(" "));
  $("card-position").textContent = `${index + 1} / ${cards.length}`;
  $("mobile-card-select").value = String(index);
  $("previous-card").disabled = index === 0;
  $("next-card").disabled = index === cards.length - 1;
  Array.from($("card-picker").children).forEach((button, position) => {
    button.setAttribute("aria-pressed", String(position === index));
  });
  renderExportControls();
  cancelAnimationFrame(storyFrame);
  const started = performance.now();
  function paint(now) {
    drawStory(canvas, card, noMotion.matches || exportJob ? 1300 : now - started, { index, length: cards.length, year });
    if (!noMotion.matches && activeStep === 2 && !exportJob) storyFrame = requestAnimationFrame(paint);
  }
  paint(started);
}

function mediaSelection(panel) {
  if (!cards.length) return null;
  const all = panel === "video" && $("video-scope").value === "all";
  const selection = all ? cards.map((card, index) => ({ card, index })) : [{ card: cards[cardIndex], index: cardIndex }];
  const content = { year, length: cards.length, selection };
  const label = panel === "instagram" ? `story-${String(cardIndex + 1).padStart(2, "0")}-${selection[0].card.id}`
    : all ? "recap" : selection[0].card.id;
  return { ...content, key: JSON.stringify(content), name: `academyunwrapped-${year}-${label}` };
}

function currentMedia(panel, target) {
  const prepared = exportedFiles[panel];
  return target && prepared?.key === target.key ? prepared.file : null;
}

function renderExportStatus(panel, target) {
  const status = exportStatuses[panel];
  const visible = status && (exportJob?.panel === panel || status.key === target?.key);
  $(`${panel}-status`).textContent = visible ? text(status.label) : "";
}

function setExportStatus(panel, label, target) {
  exportStatuses[panel] = { label, key: target.key };
  renderExportStatus(panel, mediaSelection(panel));
}

function canShareExport(panel, file) {
  return (panel === "instagram" || file.type === "video/mp4") && canShareMedia(file);
}

function renderExportControls() {
  const types = videoOptions();
  const busy = Boolean(exportJob) || sharingMedia;
  const mp4Supported = types.some(type => type.startsWith("video/mp4"));
  const mp4Shareable = mp4Supported && canShareMedia("video/mp4");
  for (const panel of exportPanels) {
    const instagram = panel === "instagram";
    const target = mediaSelection(panel);
    const file = currentMedia(panel, target);
    const image = instagram && (file ? file.type === "image/png" : !mp4Supported);
    const showShare = file ? canShareExport(panel, file) : image ? canShareMedia("image/png") : mp4Shareable;
    const shareButton = $(`${panel}-share`);
    const downloadButton = $(`${panel}-download`);
    shareButton.hidden = !showShare;
    shareButton.disabled = busy || !target;
    shareButton.textContent = text(file ? "openShare" : instagram ? "instagramPrepare" : "prepareShare");
    downloadButton.disabled = busy || !target || !instagram && !types.length;
    downloadButton.classList.toggle("button-primary", !showShare);
    downloadButton.classList.toggle("button-secondary", showShare);
    $(`${panel}-hint`).textContent = instagram
      ? [image ? text("instagramImage") : "", text(showShare ? "instagramShareHint" : "instagramDownloadHint")].filter(Boolean).join(" ")
      : mp4Supported ? text(showShare ? "shareHint" : file?.type === "video/webm" ? "shareWebM" : "shareDownloadHint") : "";
    renderExportStatus(panel, target);
  }
  $("video-scope").disabled = busy || !types.length;
}

function downloadPreparedMedia(panel, file, target) {
  downloadMedia(file, file.name);
  const label = file.type === "image/png" ? "instagramSavedImage" : file.type === "video/mp4" ? "savedMP4" : "savedWebM";
  setExportStatus(panel, label, target);
}

function shareReadyStatus(file) {
  return file.type === "image/png" ? "instagramReadyImage" : "shareReady";
}

async function startExport(panel, intent, target) {
  if (exportJob || sharingMedia || !target) return;
  const controller = new AbortController();
  exportJob = { panel, controller };
  const instagram = panel === "instagram";
  const progress = $(`${panel}-progress`);
  const cancel = $(`${panel}-cancel`);
  progress.hidden = false;
  progress.value = 0;
  setExportStatus(panel, instagram ? "instagramPreparing" : "exporting", target);
  cancel.hidden = false;
  renderExportControls();
  cancelAnimationFrame(storyFrame);
  try {
    const render = instagram ? renderInstagramStory : recordCards;
    const { blob, extension } = await render({
      selection: target.selection, year: target.year, length: target.length, signal: controller.signal,
      progress: value => { progress.value = value; },
    });
    controller.signal.throwIfAborted();
    const file = new File([blob], `${target.name}.${extension}`, { type: blob.type.split(";")[0] });
    exportedFiles[panel] = { key: target.key, file };
    if (intent === "download") downloadPreparedMedia(panel, file, target);
    else setExportStatus(panel, canShareExport(panel, file) ? shareReadyStatus(file) : extension === "webm" ? "shareWebM" : "shareUnavailable", target);
  } catch (error) {
    const failure = instagram ? "instagramExportError" : "exportError";
    setExportStatus(panel, controller.signal.aborted ? "exportCancel" : error.message === "exportHidden" ? "exportHidden" : failure, target);
  } finally {
    exportJob = null;
    progress.hidden = true;
    cancel.hidden = true;
    if (activeStep === 2) renderStory();
  }
}

function downloadSelection(panel) {
  if (exportJob || sharingMedia) return;
  const target = mediaSelection(panel);
  const file = currentMedia(panel, target);
  if (file) downloadPreparedMedia(panel, file, target);
  else startExport(panel, "download", target);
}

async function shareSelection(panel) {
  if (exportJob || sharingMedia) return;
  const target = mediaSelection(panel);
  const file = currentMedia(panel, target);
  if (!file) {
    startExport(panel, "share", target);
    return;
  }
  if (!canShareExport(panel, file)) {
    setExportStatus(panel, "shareUnavailable", target);
    return;
  }
  sharingMedia = true;
  renderExportControls();
  try {
    await navigator.share({ files: [file] });
    setExportStatus(panel, "shareOpened", target);
  } catch (error) {
    setExportStatus(panel, error.name === "AbortError" ? shareReadyStatus(file) : "shareUnavailable", target);
  } finally {
    sharingMedia = false;
    renderExportControls();
  }
}

buildWorkFields();
buildHumorFields();
yearField.max = currentYear;
yearField.value = year;
$("hero-year").textContent = year;
if (profile) $("profile-query").value = profile.name;
yearField.addEventListener("change", setYear);
$("ui-language").addEventListener("change", event => {
  language = event.target.value;
  persist();
  renderTranslations();
});
$("profile-search").addEventListener("submit", findProfile);
$("retry-source").addEventListener("click", refreshSource);
$("import-files").addEventListener("change", importFiles);

addForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = addForm.elements.title.value.trim();
  if (!title) return;
  yearData().additions.push({ id: crypto.randomUUID(), date: String(year), category: addForm.elements.category.value, title });
  persist();
  addForm.reset();
  $("record-details").open = true;
  researchPanel();
});

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => setStep(index));
  tab.addEventListener("keydown", event => {
    const targets = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (Object.hasOwn(targets, event.key)) {
      event.preventDefault();
      setStep(targets[event.key], true);
    }
  });
});
for (const jump of document.querySelectorAll("[data-jump]")) {
  jump.addEventListener("click", () => setStep(Number(jump.dataset.jump), true));
}
document.querySelector("[data-step]").addEventListener("click", () => setStep(1, true));
workForm.addEventListener("input", readWork);
workForm.addEventListener("submit", event => {
  event.preventDefault();
  setStep(2, true);
});
$("card-language").addEventListener("change", event => {
  cardLanguage = event.target.value;
  persist();
  renderStory();
});
$("mix-options").addEventListener("change", () => {
  mixed = [...$("mix-options").querySelectorAll("input:checked")].map(input => input.value);
  persist();
  renderStory();
});
$("shuffle").addEventListener("click", () => {
  seed = randomSeed();
  persist();
  renderStory();
});
$("mobile-card-select").addEventListener("change", event => selectCard(Number(event.target.value)));
$("previous-card").addEventListener("click", () => selectCard(cardIndex - 1));
$("next-card").addEventListener("click", () => selectCard(cardIndex + 1));
$("video-scope").addEventListener("change", renderExportControls);
for (const panel of exportPanels) {
  $(`${panel}-download`).addEventListener("click", () => downloadSelection(panel));
  $(`${panel}-share`).addEventListener("click", () => shareSelection(panel));
  $(`${panel}-cancel`).addEventListener("click", () => exportJob?.controller.abort());
}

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

renderTranslations();
refreshSource();
