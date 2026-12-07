const portal = "https://research.aalto.fi";
const alex = "https://api.openalex.org";
const registry = "https://pub.orcid.org/v3.0";
const ror = "https://ror.org/020hwjq30";
const authorFields = "id,display_name,orcid,affiliations";
const authorId = /^A\d+$/i;
const names = new Intl.Collator("fi");
let indexRequest;

export const tomi = {
  key: "aalto:tomi-slotte-dufva",
  name: "Tomi Slotte Dufva",
  slug: "tomi-slotte-dufva",
  author: "A5086141630",
  orcid: "0000-0003-0054-6364",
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

function orcidId(value) {
  if (!/^(?:\d{4}-\d{4}-\d{4}-\d{3}[\dX]|\d{15}[\dX])$/i.test(value)) return null;
  const digits = value.replaceAll("-", "").toUpperCase();
  const sum = Array.from(digits.slice(0, -1)).reduce((total, digit) => (total + Number(digit)) * 2, 0);
  const check = (12 - sum % 11) % 11;
  return digits.at(-1) === "0123456789X"[check] ? digits.match(/.{4}/g).join("-") : null;
}

export function profileQuery(value) {
  if (/^orcid\s*:|^\d[\d\s-]{12,}[\da-z]?$/i.test(value)) {
    const id = orcidId(value.replace(/^orcid\s*:\s*/i, ""));
    return id ? { kind: "orcid", value: id } : { kind: "invalidOrcid" };
  }
  if (authorId.test(value)) return { kind: "author", value: value.toUpperCase() };
  const hasHost = /^(?:https?:\/\/|(?:www\.)?(?:research\.aalto\.fi|orcid\.org|(?:api\.)?openalex\.org)\/)/i.test(value);
  if (!hasHost) return { kind: "name", value };

  let url;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return { kind: "invalidProfile" };
  }
  if (url.username || url.password || url.port) return { kind: "invalidProfile" };
  const path = url.pathname.replace(/\/$/, "");
  const host = url.hostname.replace(/^www\./, "");
  if (host === "orcid.org") {
    const id = orcidId(path.slice(1));
    return id ? { kind: "orcid", value: id } : { kind: "invalidOrcid" };
  }
  if (host === "openalex.org" || host === "api.openalex.org") {
    const id = path.replace(/^\/(?:authors\/)?/i, "");
    if (authorId.test(id)) return { kind: "author", value: id.toUpperCase() };
  }
  const slug = profileSlug(url.href);
  return slug ? { kind: "aalto", value: slug } : { kind: "invalidProfile" };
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

async function publicJson(url, signal, missingIsEmpty = false) {
  const timeout = AbortSignal.timeout(8000);
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (response.status === 404 && missingIsEmpty) return null;
  if (!response.ok) throw new Error(`Research API ${response.status}`);
  return response.json();
}

function openAlex(path, params, signal, missingIsEmpty) {
  const url = new URL(path, alex);
  url.search = new URLSearchParams(params);
  return publicJson(url, signal, missingIsEmpty);
}

export async function fetchAaltoSnapshot(slug, signal) {
  const url = new URL(`../data/aalto/${encodeURIComponent(slug)}.json`, import.meta.url);
  const cached = await publicJson(url, signal, true);
  if (cached && (profileSlug(cached.profile) !== slug || !Array.isArray(cached.records))) throw new Error("Aalto source data");
  return cached;
}

function fromAuthor(author) {
  const id = author?.id?.match(/\/(A\d+)$/)?.[1];
  if (!id || !author.display_name) return null;
  const years = author.affiliations?.find(affiliation => affiliation.institution?.ror === ror)?.years ?? [];
  const orcid = orcidId(author.orcid?.split("/").at(-1) ?? "");
  return { key: `openalex:${id}`, author: id, orcid, name: author.display_name, affiliation: Math.max(0, ...years) };
}

async function authorsFor(query, signal) {
  const { results } = await openAlex("/authors", {
    search: query,
    filter: `affiliations.institution.ror:${ror}`,
    select: authorFields,
    per_page: 12,
  }, signal);
  return results.map(fromAuthor).filter(Boolean);
}

async function identifierProfile(kind, value, signal) {
  const enteredOrcid = kind === "orcid" ? value : null;
  const id = enteredOrcid ? `orcid:${enteredOrcid}` : value;
  const [alexResult, orcidResult] = await Promise.allSettled([
    openAlex(`/authors/${id}`, { select: authorFields }, signal, true).then(fromAuthor),
    enteredOrcid ? publicJson(`${registry}/${enteredOrcid}/person`, signal, true) : null,
  ]);
  const author = alexResult.value;
  const person = orcidResult.value;
  if (!author && !person) {
    return {
      profiles: [],
      status: [alexResult, orcidResult].some(result => result.status === "rejected") ? "identifierUnavailable" : "identifierMissing",
    };
  }
  const { name, "researcher-urls": urls } = person ?? {};
  const publicName = name?.["credit-name"]?.value?.trim()
    || [name?.["given-names"]?.value, name?.["family-name"]?.value].filter(Boolean).join(" ").trim();
  const slugs = new Set((urls?.["researcher-url"] ?? [])
    .map(entry => profileSlug(entry.url?.value ?? "")).filter(slug => slug && slug !== tomi.slug));
  const slug = slugs.size === 1 ? [...slugs][0] : null;
  const orcid = enteredOrcid ?? author?.orcid;
  if (author?.author === tomi.author || orcid === tomi.orcid) {
    return { profiles: [tomi], direct: true };
  }
  const key = slug ? `aalto:${slug}` : author?.key ?? `orcid:${orcid}`;
  return {
    profiles: [{ ...author, key, slug, orcid, name: publicName || author?.name || `ORCID ${orcid}` }],
    direct: true,
  };
}

export async function searchProfiles(input, signal) {
  const { kind, value: query } = profileQuery(input);
  if (kind === "invalidProfile" || kind === "invalidOrcid") return { status: kind, profiles: [] };
  const slug = kind === "aalto" ? query : null;
  if (slug === tomi.slug || kind === "name" && normalized(query) === normalized(tomi.name)
    || kind === "orcid" && query === tomi.orcid || kind === "author" && query === tomi.author) {
    return { profiles: [tomi], direct: true };
  }
  if (kind === "orcid" || kind === "author") return identifierProfile(kind, query, signal);

  const [index, remote] = await Promise.allSettled([
    slug ? Promise.resolve([fromSlug(slug)]) : indexedProfiles(query),
    authorsFor(slug ? fromSlug(slug).name : query, signal),
  ]);
  const local = index.status === "fulfilled" ? index.value : [];
  const online = remote.status === "fulfilled"
    ? remote.value.filter(author => author.author !== tomi.author && author.orcid !== tomi.orcid && normalized(author.name) !== normalized(tomi.name))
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

function doiValue(value) {
  const doi = value?.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\/|^doi:\s*/i, "");
  if (!doi) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(doi);
  } catch {
    decoded = doi;
  }
  return /^10\.\d{4,9}\/\S+$/i.test(decoded) ? decoded : null;
}

function orcidDate(date) {
  const year = date?.year?.value;
  const month = date?.month?.value;
  const day = date?.day?.value;
  if (!/^\d{4}$/.test(year)) return null;
  if (!/^(?:0?[1-9]|1[0-2])$/.test(month)) return year;
  const prefix = `${year}-${month.padStart(2, "0")}`;
  return /^(?:0?[1-9]|[12]\d|3[01])$/.test(day) ? `${prefix}-${day.padStart(2, "0")}` : prefix;
}

function orcidCategory(type) {
  if (["conference-presentation", "conference-poster", "conference-output"].includes(type)) return "conference";
  if (type === "lecture-speech") return "talk";
  if (["artistic-performance", "design", "image"].includes(type)) return "art";
  if (["data-set", "software", "research-tool", "patent", "other", null].includes(type)) return "other";
  return "publication";
}

export async function fetchOrcidWorks(orcid, { start, end }, signal) {
  const id = orcidId(orcid);
  if (!id) throw new Error("ORCID identifier");
  const { group } = await publicJson(`${registry}/${id}/works`, signal);
  return {
    records: (group ?? []).flatMap(entry => {
      const candidates = entry["work-summary"] ?? [];
      const work = candidates.find(item => item.visibility === "public" && item.title?.title?.value?.trim()
        && Number.isInteger(item["put-code"]) && orcidDate(item["publication-date"]));
      if (!work) return [];
      const date = orcidDate(work["publication-date"]);
      if (date < start.slice(0, 4) || date > end) return [];
      const identifiers = work["external-ids"]?.["external-id"] ?? [];
      const doi = identifiers.filter(item => item["external-id-type"] === "doi" && item["external-id-relationship"] === "self")
        .map(item => doiValue(item["external-id-value"])).find(Boolean);
      const code = work["put-code"];
      const url = doi ? `https://doi.org/${doi.split("/").map(encodeURIComponent).join("/")}` : `${registry}/${id}/work/${code}`;
      return [{
        id: `orcid:${id}:${code}`, title: work.title.title.value.trim(), date,
        category: orcidCategory(work.type), kind: work.type === "journal-article" ? "article" : work.type,
        source: "ORCID", doi, url,
      }];
    }),
    limited: false,
  };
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
    const dates = [...container.querySelectorAll(".date"), ...container.querySelectorAll("p")];
    const date = dates.map(node => recordDate(node.textContent.trim())).find(Boolean);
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
  const titles = new Map();
  const links = new Set();
  const dois = new Set();
  return groups.flat().filter(record => {
    const titleKey = `${record.date.slice(0, 4)}|${record.category}|${normalized(record.title)}`;
    const matches = titles.get(titleKey) ?? [];
    let link;
    let provider = record.source;
    let doi = doiValue(record.doi)?.toLowerCase();
    if (record.url) {
      const url = new URL(record.url);
      if (url.origin === portal) provider = "Aalto";
      if (["doi.org", "dx.doi.org"].includes(url.hostname)) doi ??= doiValue(record.url)?.toLowerCase();
      const path = url.hostname === "research.aalto.fi" ? url.pathname.replace(/^\/(fi|en)\//, "/") : url.pathname;
      link = `${url.origin}${path.replace(/\/$/, "")}`;
    }
    const sameTitle = matches.some(other => other.provider !== provider
      && (other.date.startsWith(record.date) || record.date.startsWith(other.date)));
    if (ids.has(record.id) || sameTitle || link && links.has(link) || doi && dois.has(doi)) return false;
    ids.add(record.id);
    matches.push({ date: record.date, provider });
    titles.set(titleKey, matches);
    if (link) links.add(link);
    if (doi) dois.add(doi);
    return true;
  });
}
