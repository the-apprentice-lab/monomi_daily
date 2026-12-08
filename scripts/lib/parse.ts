import { XMLParser } from "fast-xml-parser";

export type RawItem = { title: string; url: string; date: string; summary: string; image: string };

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  processEntities: true,
});

const arr = <T>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

function text(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    if ("#text" in o) return text(o["#text"]);
  }
  return "";
}

export function stripHtml(s: string): string {
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;#/g, "&#")
    .replace(/&#(x?)([0-9a-f]+);/gi, (m, hex, code) => {
      const n = parseInt(code, hex ? 16 : 10);
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    })
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function clip(s: string, n: number): string {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const i = cut.lastIndexOf(" ");
  return (i > n * 0.6 ? cut.slice(0, i) : cut).replace(/[ ,;:.]+$/, "") + "…";
}

function toIso(s: string): string {
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

export function imageOf(it: Record<string, unknown>): string {
  const group = (it["media:group"] ?? {}) as Record<string, unknown>;
  const nodes = [it["media:thumbnail"], group["media:thumbnail"], it["media:content"], it.enclosure, it["itunes:image"]]
    .flatMap((n) => arr(n as Record<string, string> | Record<string, string>[]));
  for (const n of nodes) {
    const url = n["@_url"] ?? n["@_href"] ?? "";
    const type = n["@_type"] ?? n["@_medium"] ?? "";
    if (/^https:\/\//.test(url) && (!type || type.startsWith("image"))) return url;
  }
  const html = text(it["content:encoded"]) || text(it.content) || text(it.description) || text(it.summary);
  return html.match(/<img[^>]+src=["'](https:\/\/[^"']+\.(?:jpe?g|png|webp)[^"']*)["']/i)?.[1]?.replace(/&amp;/g, "&") ?? "";
}

function atomLink(links: unknown): string {
  const list = arr(links as Record<string, string> | Record<string, string>[]);
  const alt = list.find((l) => !l["@_rel"] || l["@_rel"] === "alternate") ?? list[0];
  return alt?.["@_href"] ?? "";
}

export function parseFeed(xml: string): RawItem[] {
  const doc = parser.parse(xml);
  const out: RawItem[] = [];
  if (doc.rss?.channel) {
    for (const it of arr(doc.rss.channel.item) as Record<string, unknown>[]) {
      const url = text(it.link) || text(it.guid);
      const body = text(it["content:encoded"]) || text(it.description);
      out.push({
        title: stripHtml(text(it.title)),
        url: url.trim(),
        date: toIso(text(it.pubDate) || text(it["dc:date"])),
        summary: clip(stripHtml(body), 400),
        image: imageOf(it),
      });
    }
  } else if (doc.feed) {
    for (const it of arr(doc.feed.entry) as Record<string, unknown>[]) {
      const body = text(it.summary) || text(it.content);
      out.push({
        title: stripHtml(text(it.title)),
        url: atomLink(it.link).trim(),
        date: toIso(text(it.published) || text(it.updated)),
        summary: clip(stripHtml(body), 400),
        image: imageOf(it),
      });
    }
  } else if (doc["rdf:RDF"]) {
    for (const it of arr(doc["rdf:RDF"].item) as Record<string, unknown>[]) {
      out.push({
        title: stripHtml(text(it.title)),
        url: text(it.link).trim(),
        date: toIso(text(it["dc:date"])),
        summary: clip(stripHtml(text(it.description)), 400),
        image: imageOf(it),
      });
    }
  }
  return out.filter((i) => i.title && /^https?:\/\//.test(i.url));
}
