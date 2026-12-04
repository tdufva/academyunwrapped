export const categories = ["publication", "conference", "talk", "art", "other"];

export const workGroups = {
  teachingGroup: ["courses", "teachingHours", "masters", "doctoral"],
  officeGroup: ["meetings", "boardMeetings", "reviews", "emailMinutes"],
  fundingGroup: ["proposals", "proposalHours"],
  readingGroup: ["read", "skimmed", "coffee", "finalFiles", "reopened"],
};
export const decimalFields = ["teachingHours", "meetings", "emailMinutes", "proposalHours", "coffee", "weeks"];
export const workFields = [...Object.values(workGroups).flat(), "weeks"];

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
  const coffeeTotal = work.coffee == null ? null : work.coffee * officeDays;
  const proposalTotal = work.proposals === 0 ? 0
    : work.proposals == null || work.proposalHours == null ? null : work.proposals * work.proposalHours;
  return { weekdays, officeDays, emailHours, coffeeTotal, proposalTotal };
}

export function activeRecords(records, period) {
  return records.filter(({ date }) => date >= period.start.slice(0, 4) && date <= period.end)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "fi"));
}

export function totalsFor(records) {
  const totals = Object.fromEntries(categories.map(category => [category, 0]));
  for (const { category } of records) if (Object.hasOwn(totals, category)) totals[category]++;
  return totals;
}

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = Math.imul(state ^ state >>> 15, state | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

export function shuffle(items, random) {
  const shuffled = [...items];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function dealLanguages(count, enabled, seed) {
  const random = seededRandom(seed);
  if (enabled.length === 1) return Array(count).fill(enabled[0]);
  const order = [];
  while (order.length < count) {
    const round = shuffle(enabled, random);
    if (round[0] === order.at(-1)) [round[0], round[1]] = [round[1], round[0]];
    order.push(...round);
  }
  return order.slice(0, count);
}
