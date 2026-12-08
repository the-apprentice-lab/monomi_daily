"use client";
import { useEffect, useMemo, useState } from "react";
import type { Article, Source } from "../../scripts/lib/types";

const KEY = "monomi-daily.read.v1";
const fmtDay = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

export default function ArticleList({ articles, sources }: { articles: Article[]; sources: Source[] }) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const [src, setSrc] = useState("");
  const [days, setDays] = useState(2);
  const [hideRead, setHideRead] = useState(false);
  const [read, setRead] = useState<Set<string>>(new Set());

  useEffect(() => {
    try { setRead(new Set(JSON.parse(localStorage.getItem(KEY) ?? "[]"))); } catch { /* stockage indisponible */ }
  }, []);
  const mark = (id: string) =>
    setRead((prev) => {
      const next = new Set(prev).add(id);
      try { localStorage.setItem(KEY, JSON.stringify([...next])); } catch { /* ignoré */ }
      return next;
    });

  const names = useMemo(() => Object.fromEntries(sources.map((s) => [s.id, s.name])), [sources]);
  const tags = useMemo(() => [...new Set(sources.flatMap((s) => s.tags))].sort(), [sources]);

  const shown = useMemo(() => {
    const limit = Date.now() - days * 86400000;
    const needle = q.trim().toLowerCase();
    return articles.filter((a) =>
      new Date(a.date).getTime() >= limit &&
      (!tag || a.tags.includes(tag)) && (!src || a.source === src) &&
      (!hideRead || !read.has(a.id)) &&
      (!needle || `${a.title} ${a.summary}`.toLowerCase().includes(needle)));
  }, [articles, q, tag, src, days, hideRead, read]);

  const groups = useMemo(() => {
    const m = new Map<string, Article[]>();
    for (const a of shown) {
      const k = fmtDay(a.date);
      m.set(k, [...(m.get(k) ?? []), a]);
    }
    return [...m.entries()];
  }, [shown]);

  return (
    <>
      <div className="filters" role="search">
        <input type="search" placeholder="Chercher un mot" aria-label="Chercher" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Thème" value={tag} onChange={(e) => setTag(e.target.value)}>
          <option value="">Tous les thèmes</option>
          {tags.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select aria-label="Source" value={src} onChange={(e) => setSrc(e.target.value)}>
          <option value="">Toutes les sources</option>
          {sources.filter((s) => s.feed).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select aria-label="Période" value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={1}>24 h</option><option value={2}>48 h</option><option value={7}>7 jours</option><option value={30}>30 jours</option>
        </select>
        <button className={`btn ghost ${hideRead ? "on" : ""}`} aria-pressed={hideRead} onClick={() => setHideRead(!hideRead)}>Masquer les lus</button>
      </div>
      <p className="sub">{shown.length} article{shown.length > 1 ? "s" : ""}</p>
      {groups.length === 0 && (
        <div className="card empty">
          {articles.length === 0
            ? "Aucun article pour l'instant. Lance « npm run ingest » en local, ou attends le prochain passage de la GitHub Action."
            : "Rien ne correspond à ces filtres."}
        </div>
      )}
      {groups.map(([day, list]) => (
        <section key={day}>
          <h2 className="day">{day}</h2>
          {list.map((a) => (
            <article key={a.id} className={`card art ${read.has(a.id) ? "read" : ""}`}>
              <h3><a href={a.url} target="_blank" rel="noopener noreferrer" onClick={() => mark(a.id)}>{a.title}</a></h3>
              <div className="meta">
                <span className="chip pink">{names[a.source] ?? a.source}</span>
                <span>{fmtTime(a.date)}</span>
                {a.tags.map((t) => <span key={t} className="chip">{t}</span>)}
              </div>
              {a.summary && <p className="sub" style={{ margin: "6px 0 0" }}>{a.summary}</p>}
            </article>
          ))}
        </section>
      ))}
    </>
  );
}
