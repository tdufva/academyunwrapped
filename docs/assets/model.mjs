export const categories = {
  publication: "Julkaisut",
  conference: "Konferenssit ja seminaarit",
  talk: "Muut puheenvuorot",
  art: "Taiteelliset tuotokset",
  other: "Muu toiminta",
};

export const countFields = ["courses", "masters", "doctoral", "reviews"];
export const workFields = [...countFields, "teachingHours", "meetings", "emailMinutes", "weeks"];

const numbers = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 2 });
const dayLabel = new Intl.DateTimeFormat("fi-FI", { timeZone: "UTC", day: "numeric", month: "numeric", year: "numeric" });

export function formatNumber(value) {
  return numbers.format(value);
}

export function helsinkiToday(now = new Date()) {
  const values = Object.fromEntries(new Intl.DateTimeFormat("en", {
    timeZone: "Europe/Helsinki", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now).map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function periodFor(year, today = helsinkiToday()) {
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;
  return { start, end: end < today ? end : today };
}

export function formatDate(date) {
  return dayLabel.format(new Date(`${date}T00:00:00Z`));
}

export function weekdaysBetween(start, end) {
  let total = 0;
  const last = Date.parse(`${end}T00:00:00Z`);
  for (let day = Date.parse(`${start}T00:00:00Z`); day <= last; day += 86400000) {
    const weekday = new Date(day).getUTCDay();
    if (weekday >= 1 && weekday <= 5) total++;
  }
  return total;
}

export function workSummary(period, work) {
  const weekdays = weekdaysBetween(period.start, period.end);
  const leaveDays = work.vacation ? (work.weeks ?? 0) * 5 : 0;
  const officeDays = Math.max(weekdays - leaveDays, 0);
  const emailHours = work.emailMinutes == null ? null : work.emailMinutes * officeDays / 60;
  return { weekdays, officeDays, emailHours };
}

export function activeRecords(records, period) {
  return records.filter(({ date }) => date >= period.start.slice(0, 4) && date <= period.end)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "fi"));
}

export function totalsFor(records) {
  const totals = Object.fromEntries(Object.keys(categories).map(category => [category, 0]));
  for (const { category } of records) totals[category]++;
  return totals;
}

export function yearCards({ year, name, records, work, period }) {
  const { publication, conference, talk, art, other } = totalsFor(records);
  const { officeDays, emailHours } = workSummary(period, work);
  const cards = [{
    id: "cover",
    label: "Vuoden kansi",
    heading: "Akateeminen vuoteni",
    value: String(year),
    byline: name,
    theme: "cover",
  }];

  const addCard = (id, label, heading, theme, rows, highlight) => {
    const available = rows.filter(([value]) => value != null);
    if (!available.length) return;
    const [main, ...rest] = available;
    cards.push({ id, label, heading, theme, value: main[0], units: main[1], rows: rest, highlight });
  };
  const quantity = (amount, label) => [amount == null ? null : formatNumber(amount), label];
  const hours = (amount, label) => [amount == null ? null : `${formatNumber(amount)} h`, label];
  const example = (...types) => records.find(record => types.includes(record.category))?.title;

  if (publication || art) {
    addCard("output", "Julkaisut ja taide", "Tutkimus ja taide", "output", [
      quantity(publication || null, "julkaisua"),
      quantity(art || null, "taiteellista tuotosta"),
    ], example("publication", "art"));
  }
  if (conference || talk) {
    addCard("talks", "Puheenvuorot", "Lavalla ja linjoilla", "talks", [
      quantity(conference || null, "konferenssi- ja seminaarimerkintää"),
      quantity(talk || null, "muuta puheenvuoroa"),
    ], example("conference", "talk"));
  }
  if (other) {
    addCard("other", "Muu toiminta", "Muu akateeminen työ", "other", [
      quantity(other, "muuta merkintää"),
    ], example("other"));
  }
  addCard("teaching", "Opetus ja ohjaus", "Luokassa ja ohjauksessa", "teaching", [
    quantity(work.courses, "opetettua kurssia"),
    hours(work.teachingHours, "opetusta"),
    quantity(work.masters, "maisterin opinnäytettä"),
    quantity(work.doctoral, "tohtoriopiskelijaa"),
  ]);
  addCard("service", "Työarki", "Työ kalenterin takana", "service", [
    hours(work.meetings, "kokouksia"),
    quantity(work.reviews, "vertaisarviota"),
    hours(emailHours, "sähköpostia, arvio"),
    [work.emailMinutes == null ? null : `${formatNumber(work.emailMinutes)} min`, "sähköpostia / työpäivä"],
  ]);
  if (work.vacation || work.emailMinutes != null) {
    addCard("days", "Työpäivät ja lomat", "Vuoden työpäivät", "days", [
      quantity(officeDays, "työpäivää lomien jälkeen"),
      quantity(work.vacation ? work.weeks : null, "lomaviikkoa"),
    ]);
  }
  return cards;
}
