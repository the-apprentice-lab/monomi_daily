"use client";
import { useMemo, useState } from "react";
import Story from "@/components/Story";
import { usePrefs } from "@/lib/prefs";
import type { Article, Source } from "../../scripts/lib/types";

export default function ArticleList({ articles, sources }: { articles: Article[]; sources: Source[] }) {
  const [q, setQ] = useState("");
  const [src, setSrc] = useState("");
  const [days, setDays] = useState(2);
  const [hideRead, setHideRead] = useState(false);
  const [count, setCount] = useState(24);
  const { read } = usePrefs();

  const names = useMemo(() => Object.fromEntries(sources.map((s) => [s.id, s.name])), [sources]);

  const shown = useMemo(() => {
    const limit = Date.now() - days * 86400000;
    const needle = q.trim().toLowerCase();
    return articles.filter((a) =>
      new Date(a.date).getTime() >= limit &&
      (!src || a.source === src) &&
      (!hideRead || !read.includes(a.id)) &&
      (!needle || `${a.title} ${a.summary}`.toLowerCase().includes(needle)));
  }, [articles, q, src, days, hideRead, read]);

  return (
    <>
      <div className="filters" role="search">
        <input type="search" placeholder="Chercher un mot" aria-label="Chercher" value={q} onChange={(e) => setQ(e.target.value)} />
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
          <Story key={a.id} article={a} source={names[a.source] ?? a.source} />
        ))}
      </div>
      {shown.length > count && <button className="btn more" onClick={() => setCount(count + 24)}>Afficher plus</button>}
    </>
  );
}
