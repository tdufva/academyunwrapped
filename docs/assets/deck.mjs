import { formatNumber, languages } from "./i18n.mjs";
import { dealLanguages, seededRandom, shuffle, totalsFor, workSummary } from "./model.mjs?v=2";

const copy = {
  cover: ["Akateeminen vuoteni", "Mitt akademiska år", "My academic year"],
  coverStamp: ["HYVÄKSYTTY PIENIN KORJAUKSIN", "GODKÄND MED SMÅ ÄNDRINGAR", "ACCEPTED WITH MINOR REVISIONS"],
  output: ["Kirjoitit sen.", "Du skrev det.", "You wrote it."],
  outputNote: ["Lähdeluettelo selvisi vertaisarvioinnista.", "Referenslistan överlevde granskningen.", "The reference list survived peer review."],
  outputList: ["Nostot julkaisuista", "Publikationer i fokus", "Publication highlights"],
  publication: ["julkaisua", "publikationer", "publications"],
  art: ["taiteellista tuotosta", "konstnärliga arbeten", "artistic outputs"],
  talks: ["Annoit mikrofonin palaa.", "Du tog mikrofonen.", "You took the mic."],
  talksNote: ["”Kuuluuko ääni?” lasketaan alkusoitoksi.", "”Hörs jag?” räknas som förspel.", "“Can everyone hear me?” counts as the opening act."],
  talksList: ["Nostot esiintymisistä", "Framträdanden i fokus", "Appearance highlights"],
  conference: ["konferenssi- ja seminaarimerkintää", "konferens- och seminarieposter", "conference and seminar records"],
  talk: ["muuta puheenvuoroa", "övriga framträdanden", "other appearances"],
  other: ["Vielä tämäkin.", "Och allt detta också.", "And somehow, this too."],
  otherCount: ["muuta merkintää", "övriga poster", "other records"],
  otherNote: ["Laatikko ”muut tehtävät” osoittautui aika tilavaksi.", "Rutan ”övriga uppgifter” var överraskande rymlig.", "The box marked “other duties” was surprisingly roomy."],
  teaching: ["Luokkahuoneessa", "I klassrummet", "In the classroom"],
  courses: ["opetettua kurssia", "undervisade kurser", "courses taught"],
  teachingHours: ["opetusta", "undervisning", "of teaching"],
  masters: ["maisterin opinnäytettä", "magisterarbeten", "master’s theses"],
  doctoral: ["tohtoriopiskelijaa", "doktorander", "doctoral researchers"],
  service: ["Kalenteri vei voiton.", "Kalendern vann.", "The calendar won."],
  meetings: ["kokouksia", "möten", "of meetings"],
  boardMeetings: ["yhdistyksen hallituksen kokousta", "styrelsemöten i föreningar", "association board meetings"],
  reviews: ["vertaisarviota", "sakkunniggranskningar", "peer reviews"],
  email: ["sähköpostia, arvio", "e-post, uppskattning", "of email, estimated"],
  serviceNote: ["Seuraava kokous päättää, tarvitaanko tästä kokous.", "Nästa möte avgör om frågan behöver ett möte.", "The next meeting will decide whether this needs a meeting."],
  funding: ["Hakemus lähetetty.", "Ansökan inskickad.", "Proposal submitted."],
  proposals: ["lähetettyä rahoitushakemusta", "inskickade finansieringsansökningar", "funding proposals submitted"],
  proposalHours: ["keskimäärin per hakemus", "i genomsnitt per ansökan", "on average per proposal"],
  proposalTotal: ["hakemuksiin yhteensä", "totalt på ansökningar", "spent on proposals"],
  fundingNote: ["Työsuunnitelma valmistui ensin. Tiedostonimi viimeisenä.", "Arbetsplanen blev klar först. Filnamnet kom sist.", "The work plan was finished first. The filename came last."],
  reading: ["Lukupino elää.", "Läshögen lever.", "The reading pile lives."],
  read: ["loppuun luettua artikkelia", "färdiglästa artiklar", "papers read to the end"],
  skimmed: ["puoliksi selattua artikkelia", "halvvägs skummade artiklar", "papers skimmed halfway"],
  readingNote: ["Tiivistelmän mukaan palaat tähän huomenna.", "Enligt abstraktet återkommer du till det här i morgon.", "The abstract says you’ll get back to this tomorrow."],
  coffee: ["Kofeiinia ja vertaisarviointia", "Koffein och sakkunniggranskning", "Caffeine and peer review"],
  coffeeTotal: ["kahvikuppia, arvio", "koppar kaffe, uppskattning", "cups of coffee, estimated"],
  coffeeDay: ["kuppia per työpäivä", "koppar per arbetsdag", "cups per workday"],
  officeDays: ["työpäivää lomien jälkeen", "arbetsdagar efter ledighet", "workdays after leave"],
  coffeeNote: ["Kahvikone voisi jo saada yhteiskirjoittajuuden.", "Kaffemaskinen förtjänar snart ett medförfattarskap.", "The coffee machine is getting close to co-author status."],
  files: ["final_FINAL_oikeasti", "final_FINAL_påriktigt", "final_FINAL_for_real"],
  finalFiles: ["”final”-nimistä tiedostoa", "filer döpta till ”final”", "files named “final”"],
  reopened: ["uudelleen avattua välilehteä", "flikar öppnade på nytt", "tabs reopened"],
  filesNote: ["Liite ”final” lähetettiin tutkimatta liitettä ”final 2”.", "Bilagan ”final” skickades innan någon öppnade ”final 2”.", "The “final” attachment went out before anyone opened “final 2”."],
  days: ["Kalenterin välissä", "Mellan kalenderbladen", "Between calendar pages"],
  leave: ["lomaviikkoa", "semesterveckor", "weeks of leave"],
  emailDay: ["sähköpostia per työpäivä", "e-post per arbetsdag", "of email per workday"],
  comparison: ["Rinnakkaistodellisuudessa", "I ett parallellt universum", "In a parallel universe"],
  meetsBasis: ["Kokouksiin käytetty aika", "Tid lagd på möten", "Time spent in meetings"],
  emailBasis: ["Sähköpostiarvio", "Uppskattad e-posttid", "Estimated email time"],
  proposalsBasis: ["Hakemuksiin käytetty aika", "Tid lagd på ansökningar", "Time spent on proposals"],
  teachingBasis: ["Opetukseen käytetty aika", "Tid lagd på undervisning", "Time spent teaching"],
  walk: ["kävelyä", "promenad", "of walking"],
  walkAssumption: ["Oletus 4,5 km tunnissa", "Antagande: 4,5 km i timmen", "Assumption: 4.5 km per hour"],
  knit: ["neulottua villapaitaa", "stickade ylletröjor", "knitted sweaters"],
  knitAssumption: ["Oletus 40 tuntia per villapaita", "Antagande: 40 timmar per tröja", "Assumption: 40 hours per sweater"],
  ceiling: ["Sikstuksen kappelin katosta", "av Sixtinska kapellets tak", "of the Sistine Chapel ceiling"],
  ceilingAssumption: ["Kuvitteellinen urakka: 10 000 tuntia", "Tänkt arbetsinsats: 10 000 timmar", "Imaginary project: 10,000 hours"],
  films: ["90 minuutin elokuvaa", "90-minutersfilmer", "90-minute films"],
  filmsAssumption: ["Oletus 1,5 tuntia per elokuva", "Antagande: 1,5 timmar per film", "Assumption: 1.5 hours per film"],
};

function word(key, language) {
  return copy[key][languages.indexOf(language)];
}

function setupCards(records, work, period, seed) {
  const counts = totalsFor(records);
  const { coffeeTotal, emailHours, officeDays, proposalTotal } = workSummary(period, work);
  const sortedPublications = records.filter(record => record.category === "publication")
    .sort((a, b) => Number(b.kind === "article" || /artikkeli|article/i.test(b.type ?? "")) -
      Number(a.kind === "article" || /artikkeli|article/i.test(a.type ?? "")));
  const appearances = [
    ...records.filter(record => record.category === "talk"),
    ...records.filter(record => record.category === "conference"),
  ];
  const cards = [{ id: "cover", theme: "cover", heading: "cover", style: "cover", kicker: "coverStamp" }];
  const addStats = (id, heading, theme, metrics, kicker) => {
    const available = metrics.filter(([, value]) => value != null);
    if (available.length) cards.push({ id, heading, theme, metrics: available, kicker, style: "stats" });
  };
  const addPicks = (id, theme, picks) => {
    if (picks.length) cards.push({ id, heading: id, theme, entries: picks.slice(0, 2), style: "picks" });
  };
  addStats("output", "output", "output", [
    ["publication", counts.publication || null], ["art", counts.art || null],
  ], "outputNote");
  addPicks("outputList", "outputList", sortedPublications);
  addStats("talks", "talks", "talks", [
    ["conference", counts.conference || null], ["talk", counts.talk || null],
  ], "talksNote");
  addPicks("talksList", "talksList", appearances);
  addStats("other", "other", "other", [["otherCount", counts.other || null]], "otherNote");
  addStats("teaching", "teaching", "teaching", [
    ["courses", work.courses], ["teachingHours", work.teachingHours, "h"],
    ["masters", work.masters], ["doctoral", work.doctoral],
  ]);
  addStats("service", "service", "service", [
    ["meetings", work.meetings, "h"], ["boardMeetings", work.boardMeetings],
    ["reviews", work.reviews], ["email", emailHours, "h"],
  ], "serviceNote");
  addStats("funding", "funding", "funding", [
    ["proposals", work.proposals], ["proposalTotal", proposalTotal, "h"], ["proposalHours", work.proposalHours, "h"],
  ], "fundingNote");
  addStats("reading", "reading", "reading", [
    ["read", work.read], ["skimmed", work.skimmed],
  ], "readingNote");
  addStats("coffee", "coffee", "coffee", [
    ["coffeeTotal", coffeeTotal], ["coffeeDay", work.coffee], ["officeDays", work.coffee != null ? officeDays : null],
  ], "coffeeNote");
  addStats("files", "files", "files", [
    ["finalFiles", work.finalFiles], ["reopened", work.reopened],
  ], "filesNote");
  if (work.vacation || work.emailMinutes != null) {
    addStats("days", "days", "days", [
      ["officeDays", officeDays], ["leave", work.vacation ? work.weeks : null], ["emailDay", work.emailMinutes, "min"],
    ]);
  }

  const bases = [
    ["meetsBasis", work.meetings], ["emailBasis", emailHours],
    ["proposalsBasis", proposalTotal], ["teachingBasis", work.teachingHours],
  ].filter(([, hours]) => hours > 0);
  if (bases.length) {
    const random = seededRandom(seed ^ 0xB34A16);
    const comparisons = [["walk", 4.5, "km"], ["knit", 1 / 40, ""], ["ceiling", 100 / 10000, "%"]];
    if (bases.length >= 3) comparisons.push(["films", 1 / 1.5, ""]);
    const variants = shuffle(comparisons, random);
    const basisOrder = [bases[0], ...shuffle(bases.slice(1), random)];
    for (const [index, [kind, rate, unit]] of variants.entries()) {
      const [basis, hours] = basisOrder[index % basisOrder.length];
      cards.push({
        id: kind, heading: "comparison", style: "comparison", theme: kind, kicker: `${kind}Assumption`,
        metrics: [[kind, hours * rate, unit], [basis, hours, "h"]],
      });
    }
  }
  return cards;
}

export function yearCards({ year, name, records, work, period, enabledLanguages, seed }) {
  const raw = setupCards(records, work, period, seed);
  const order = dealLanguages(raw.length, enabledLanguages, seed);
  return raw.map((card, index) => {
    const language = order[index];
    const heading = word(card.heading, language);
    return {
      id: card.id, label: card.style === "comparison" ? word(card.id, language) : heading,
      heading, theme: card.theme, style: card.style, language,
      byline: card.style === "cover" ? name : undefined,
      value: card.style === "cover" ? String(year) : undefined,
      entries: card.entries,
      kicker: card.kicker && word(card.kicker, language),
      rows: (card.metrics ?? []).map(([label, number, unit]) => {
        const value = formatNumber(number, language);
        return [unit ? `${value} ${unit}` : value, word(label, language)];
      }),
    };
  });
}
