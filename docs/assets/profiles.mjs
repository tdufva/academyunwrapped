const portal = "https://research.aalto.fi";
const alex = "https://api.openalex.org";
const ror = "https://ror.org/020hwjq30";
const names = new Intl.Collator("fi");
let indexRequest;

export const tomi = {
  key: "aalto:tomi-slotte-dufva",
  name: "Tomi Slotte Dufva",
  slug: "tomi-slotte-dufva",
  author: "A5086141630",
};

export function profileUrl(slug) {
  return `${portal}/en/persons/${encodeURIComponent(slug)}/`;
}

export function profileSlug(value) {
  try {
    const url = new URL(value, portal);
    const [, , section, slug] = url.pathname.split("/");
    if (url.protocol !== "https:" || url.host !== "research.aalto.fi" || section !== "persons" || !slug) return null;
    const decoded = decodeURIComponent(slug);
    return /^[\p{L}\p{M}\p{N}.'’_-]+$/u.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

function normalized(text) {
  return text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function fromSlug(slug) {
  const name = slug.replace(/-\d+$/, "").split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  return { key: `aalto:${slug}`, slug, name };
}

async function indexedProfiles(query) {
  indexRequest ??= fetch(new URL("../data/profiles.json", import.meta.url))
    .then(response => {
      if (!response.ok) throw new Error("profile-index");
      return response.json();
    })
    .catch(error => {
      indexRequest = null;
      throw error;
    });
  const slugs = await indexRequest;
  const needle = normalized(query);
  if (!needle) return [];
  const tokens = needle.split(" ");
  return slugs.flatMap(slug => {
    if (slug === tomi.slug) return [];
    const profile = fromSlug(slug);
    const name = normalized(profile.name);
    const parts = name.split(" ");
    if (tokens.length > parts.length || !tokens.every(token => parts.some(part => part.startsWith(token)))) return [];
    const score = name === needle ? 0 : name.startsWith(needle) ? 1 : 2;
    return [{ profile, score }];
  }).sort((a, b) => a.score - b.score || names.compare(a.profile.name, b.profile.name))
    .slice(0, 12).map(({ profile }) => profile);
}

async function openAlex(path, params, signal) {
  const url = new URL(path, alex);
  url.search = new URLSearchParams(params);
  const response = await fetch(url, { signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(8000)]) : AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`OpenAlex ${response.status}`);
  return response.json();
}

async function authorsFor(query, signal) {
  const { results } = await openAlex("/authors", {
    search: query,
    filter: `affiliations.institution.ror:${ror}`,
    select: "id,display_name,affiliations",
    per_page: 12,
  }, signal);
  return results.flatMap(author => {
    const id = author.id?.match(/\/([A]\d+)$/)?.[1];
    if (!id || !author.display_name) return [];
    const years = author.affiliations?.find(affiliation => affiliation.institution.ror === ror)?.years ?? [];
    return [{ key: `openalex:${id}`, author: id, name: author.display_name, affiliation: Math.max(0, ...years) }];
  });
}

export async function searchProfiles(query, signal) {
  const looksLikeUrl = /^https?:\/\//i.test(query);
  const slug = looksLikeUrl ? profileSlug(query) : null;
  if (looksLikeUrl && !slug) return { invalid: true, profiles: [] };
  if (slug === tomi.slug || (!looksLikeUrl && normalized(query) === normalized(tomi.name))) {
    return { profiles: [tomi], direct: true };
  }

  const [index, remote] = await Promise.allSettled([
    slug ? Promise.resolve([fromSlug(slug)]) : indexedProfiles(query),
    authorsFor(slug ? fromSlug(slug).name : query, signal),
  ]);
  const local = index.status === "fulfilled" ? index.value : [];
  const online = remote.status === "fulfilled"
    ? remote.value.filter(author => author.author !== tomi.author && normalized(author.name) !== normalized(tomi.name))
    : [];
  const profiles = local.map(profile => {
    const name = normalized(profile.name);
    const candidates = online.filter(author => normalized(author.name) === name);
    const identical = local.filter(result => normalized(result.name) === name);
    return candidates.length === 1 && identical.length === 1
      ? { ...candidates[0], ...profile, name: candidates[0].name }
      : profile;
  });
  const unique = new Set(profiles.map(profile => profile.author));
  if (!slug) profiles.push(...online.filter(profile => !unique.has(profile.author)));
  return { profiles, offline: remote.status === "rejected" };
}

export async function fetchPublications(author, { start, end }, signal) {
  if (!/^A\d+$/.test(author)) return { records: [], limited: false };
  const { results, meta } = await openAlex("/works", {
    filter: `author.id:${author},from_publication_date:${start},to_publication_date:${end}`,
    select: "id,display_name,publication_date,doi,type",
    sort: "publication_date:desc",
    per_page: 200,
  }, signal);
  const records = results.flatMap(work => {
    const id = work.id?.match(/\/(W\d+)$/)?.[1];
    if (!id || !work.display_name || !work.publication_date) return [];
    return [{
      id: `openalex:${id}`, title: work.display_name, date: work.publication_date,
      category: "publication", kind: work.type, source: "OpenAlex", doi: work.doi,
      url: work.doi?.startsWith("https://doi.org/") ? work.doi : `https://openalex.org/${id}`,
    }];
  });
  return { records, limited: meta.count > results.length };
}

const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const datePattern = /\b(?:(\d{1,2})\s+)?(?:(Jan\w*|Feb\w*|Mar\w*|Apr\w*|May|Jun\w*|Jul\w*|Aug\w*|Sep\w*|Oct\w*|Nov\w*|Dec\w*)\.?\s+)?((?:19|20)\d{2})\b/i;

function recordDate(raw) {
  const numeric = raw?.match(/\b(\d{2})\/(\d{2})\/((?:19|20)\d{2})\b/);
  if (numeric) return `${numeric[3]}-${numeric[2]}-${numeric[1]}`;
  const found = raw?.match(datePattern);
  if (!found) return null;
  const [, day, month, year] = found;
  if (!month) return year;
  const monthNumber = String(months.indexOf(month.slice(0, 3).toLowerCase()) + 1).padStart(2, "0");
  return `${year}-${monthNumber}${day ? `-${day.padStart(2, "0")}` : ""}`;
}

function categoryFor(section, type) {
  if (section === "publications") return /artistic and non-textual|exhibition|art in coproduction|artistic work/i.test(type) ? "art" : "publication";
  if (section !== "activities") return "other";
  if (/conference presentation|participating in or organising an event|scientific or program committee/i.test(type)) return "conference";
  if (/talk or presentation types|invited academic talk|keynote|public outreach/i.test(type)) return "talk";
  return "other";
}

export function parseAaltoFile(html, profile) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const page = template.content;
  const canonical = page.querySelector('meta[property="og:url"]')?.content ?? page.querySelector('link[rel="canonical"]')?.getAttribute("href");
  const owner = canonical && profileSlug(canonical);
  if (!owner || (profile.slug && owner !== profile.slug)) return [];

  return [...page.querySelectorAll("h3.title a[href]")].flatMap(anchor => {
    const url = new URL(anchor.getAttribute("href"), portal);
    const [, , section, slug] = url.pathname.split("/");
    if (url.origin !== portal || !slug || !["publications", "activities", "projects", "prizes", "clippings"].includes(section)) return [];
    const container = anchor.closest("div.rendering");
    if (!container) return [];
    const type = container.querySelector(".type, .type_classification")?.textContent?.trim() ?? "";
    const lines = [...container.querySelectorAll("p, span.date")].map(node => node.textContent.trim());
    const dateLine = lines.find(line => line && recordDate(line));
    const date = recordDate(dateLine);
    const title = anchor.textContent.trim();
    if (!date || !title) return [];
    const category = categoryFor(section, type || container.textContent);
    return [{
      id: `aalto:${section}:${slug}`,
      url: `${portal}/en/${section}/${slug}/`,
      source: "Aalto",
      category, title, date, type,
      kind: /journal|article ›/i.test(type) ? "article" : undefined,
    }];
  });
}

export function mergeResearch(...groups) {
  const ids = new Set();
  const titles = new Set();
  const links = new Set();
  return groups.flat().filter(record => {
    const titleKey = `${record.date.slice(0, 4)}|${record.category}|${normalized(record.title)}`;
    let link;
    if (record.url) {
      const url = new URL(record.url);
      const path = url.hostname === "research.aalto.fi" ? url.pathname.replace(/^\/(fi|en)\//, "/") : url.pathname;
      link = `${url.origin}${path.replace(/\/$/, "")}`;
    }
    if (ids.has(record.id) || titles.has(titleKey) || (link && links.has(link))) return false;
    ids.add(record.id);
    titles.add(titleKey);
    if (link) links.add(link);
    return true;
  });
}
