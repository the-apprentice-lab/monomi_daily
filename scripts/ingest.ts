import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { parseFeed } from "./lib/parse";
import type { Article, Health, Source } from "./lib/types";

const KEEP_DAYS = 30;
const TIMEOUT_MS = 15000;
const UA = "MonomiDaily/0.1 (+veille personnelle; lecture de flux publics)";

const read = <T>(p: string, fallback: T): T => {
  try { return JSON.parse(readFileSync(p, "utf8")) as T; } catch { return fallback; }
};

async function fetchText(url: string): Promise<string> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctl.signal, headers: { "user-agent": UA, accept: "application/rss+xml, application/atom+xml, text/xml, */*" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(t);
  }
}

async function pageImage(url: string): Promise<string | undefined> {
  try {
    const html = await fetchText(url);
    const tag = html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]*>/i)?.[0] ?? "";
    const found = tag.match(/content=["'](https:\/\/[^"']+)["']/i)?.[1] ?? "";
    return found.replace(/&amp;/g, "&");
  } catch (e) {
    return e instanceof Error && e.message.startsWith("HTTP") ? "" : undefined;
  }
}

const idOf = (url: string) => createHash("sha1").update(url).digest("hex").slice(0, 12);

async function main() {
  const sources = read<Source[]>("data/sources.json", []).filter((s) => s.feed);
  const old = read<Article[]>("data/articles.json", []);
  const health: Health = read<Health>("data/health.json", {});
  const now = new Date();
  const byUrl = new Map(old.map((a) => [a.url, a]));

  const results = await Promise.allSettled(
    sources.map(async (s) => ({ s, items: parseFeed(await fetchText(s.feed!)) })),
  );

  results.forEach((r, i) => {
    const s = sources[i];
    if (r.status === "rejected") {
      const msg = r.reason instanceof Error ? r.reason.message : String(r.reason);
      health[s.id] = { ok: false, at: now.toISOString(), count: health[s.id]?.count ?? 0, error: msg };
      console.warn(`x ${s.id}: ${msg}`);
      return;
    }
    let added = 0;
    for (const it of r.value.items.slice(0, 40)) {
      const known = byUrl.get(it.url);
      if (known) {
        known.title = it.title;
        known.summary = it.summary;
        if (it.image) known.image = it.image;
        continue;
      }
      byUrl.set(it.url, {
        id: idOf(it.url), source: s.id, title: it.title, url: it.url,
        date: it.date || now.toISOString(), summary: it.summary, tags: s.tags,
        image: it.image || undefined,
        fetched: now.toISOString(),
      });
      added++;
    }
    health[s.id] = { ok: true, at: now.toISOString(), count: r.value.items.length };
    console.log(`ok ${s.id}: ${r.value.items.length} lus, ${added} nouveaux`);
  });

  const limit = now.getTime() - KEEP_DAYS * 86400000;
  const all = [...byUrl.values()]
    .filter((a) => new Date(a.date).getTime() >= limit)
    .sort((a, b) => b.date.localeCompare(a.date));

  const missing = all.filter((a) => a.image === undefined).slice(0, 150);
  for (let i = 0; i < missing.length; i += 10) {
    await Promise.all(missing.slice(i, i + 10).map(async (a) => { a.image = await pageImage(a.url); }));
  }

  writeFileSync("data/articles.json", JSON.stringify(all, null, 1) + "\n");
  writeFileSync("data/health.json", JSON.stringify(health, null, 1) + "\n");
  console.log(`${all.length} articles gardés`);
  // Un flux en panne ne doit pas casser la CI : on sort en 0 tant qu'au moins un flux répond.
  if (results.every((r) => r.status === "rejected")) {
    console.error("Aucun flux n'a répondu.");
    process.exit(1);
  }
}
main();
