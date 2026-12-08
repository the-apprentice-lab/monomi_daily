"use client";
import { useEffect, useMemo, useState } from "react";
import Story from "@/components/Story";
import type { Article, Source } from "../../scripts/lib/types";

const KEY = "monomi-daily.read.v1";

export default function ArticleList({ articles, sources }: { articles: Article[]; sources: Source[] }) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const [src, setSrc] = useState("");
  const [days, setDays] = useState(2);
  const [hideRead, setHideRead] = useState(false);
  const [count, setCount] = useState(24);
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
      {shown.length === 0 && (
        <div className="card empty">
          {articles.length === 0
            ? "Aucun article pour l'instant. Lance « npm run ingest » en local, ou attends le prochain passage de la GitHub Action."
            : "Rien ne correspond à ces filtres."}
        </div>
      )}
      <div className="grid">
        {shown.slice(0, count).map((a) => (
          <Story key={a.id} article={a} source={names[a.source] ?? a.source} read={read.has(a.id)} onOpen={() => mark(a.id)} />
        ))}
      </div>
      {shown.length > count && <button className="btn more" onClick={() => setCount(count + 24)}>Afficher plus</button>}
    </>
  );
}
