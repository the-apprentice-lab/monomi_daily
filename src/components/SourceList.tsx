"use client";
import { useState } from "react";
import Thumb from "@/components/Thumb";
import { usePrefs } from "@/lib/prefs";
import { TOPICS } from "@/lib/topics";
import type { Source } from "../../scripts/lib/types";

type Item = Source & { image?: string; latest?: string; count: number; error?: string };

const KINDS = [["", "Tout"], ["article", "Articles"], ["video", "Vidéos"], ["podcast", "Podcasts"], ["fav", "★ Favoris"]];
const LABELS: Record<string, string> = { ...Object.fromEntries(TOPICS), front: "Front", secu: "Sécurité", release: "Versions" };
const kindOf = (s: Source) => (s.tags.includes("video") ? "video" : s.tags.includes("podcast") ? "podcast" : "article");

export default function SourceList({ sources }: { sources: Item[] }) {
  const { isFav, setFav, hidden, toggleHidden } = usePrefs();
  const [kind, setKind] = useState("");
  const [theme, setTheme] = useState("");
  const [q, setQ] = useState("");
  const shown = sources
    .filter((s) =>
      (!kind || (kind === "fav" ? isFav(s) : kindOf(s) === kind)) &&
      (!theme || s.tags.includes(theme)) &&
      s.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => Number(isFav(b)) - Number(isFav(a)) || a.name.localeCompare(b.name));

  return (
    <>
      <div className="themes" role="group" aria-label="Type de source">
        {KINDS.map(([id, label]) => <button key={id} aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</button>)}
      </div>
      <div className="filters">
        <input type="search" placeholder="Chercher une source" aria-label="Chercher une source" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Thème" value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="">Tous les thèmes</option>
          {TOPICS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <span className="sub">{shown.length} source{shown.length > 1 ? "s" : ""}</span>
      </div>
      <div className="sources">
        {shown.map((s) => {
          const fav = isFav(s);
          const off = hidden.includes(s.id);
          const type = kindOf(s);
          return (
            <article className={`source ${off ? "off" : ""}`} key={s.id}>
              <div className="cover">
                <Thumb src={s.image} label={s.name.slice(0, 2).toUpperCase()} />
                <span className={`kind ${type}`}>{type === "video" ? "Vidéo" : type === "podcast" ? "Podcast" : s.feed ? "Articles" : "Lien"}</span>
                <button className="star" aria-pressed={fav} aria-label={fav ? `Retirer ${s.name} des favoris` : `Ajouter ${s.name} aux favoris`} onClick={() => setFav(s.id, !fav)}>{fav ? "★" : "☆"}</button>
              </div>
              <h3><a href={s.site} target="_blank" rel="noopener noreferrer">{s.name}</a></h3>
              <p className="latest">{s.error ? `Flux en échec : ${s.error}` : s.latest ?? (s.feed ? "Rien sur les 30 derniers jours" : "Pas de flux, ouvrir le site")}</p>
              <ul className="badges">
                {s.tags.filter((t) => LABELS[t]).map((t) => <li key={t}>{LABELS[t]}</li>)}
                <li>{s.lang.toUpperCase()}</li>
              </ul>
              {s.feed && type === "article" && (
                <button className="seen" aria-pressed={off} onClick={() => toggleHidden(s.id)}>{off ? "Masquée de l'accueil" : "Masquer de l'accueil"}</button>
              )}
            </article>
          );
        })}
      </div>
      {shown.length === 0 && <p className="empty">Aucune source ne correspond.</p>}
    </>
  );
}
