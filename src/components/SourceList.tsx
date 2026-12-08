"use client";
import { usePrefs } from "@/lib/prefs";
import type { Health, Source } from "../../scripts/lib/types";

export default function SourceList({ sources, health }: { sources: Source[]; health: Health }) {
  const { isFav, setFav, hidden, toggleHidden } = usePrefs();
  return (
    <div className="grid">
      {sources.map((s) => {
        const h = health[s.id];
        const fav = isFav(s);
        const off = hidden.includes(s.id);
        return (
          <div className="card" key={s.id}>
            <h3><a href={s.site} target="_blank" rel="noopener noreferrer">{s.name}</a></h3>
            <div className="meta">
              {!s.feed ? <span className="chip">pas de flux, ouvrir le site</span>
                : h && !h.ok ? <span className="chip red">échec : {h.error}</span> : null}
              {s.tags.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>
            {s.note && <p className="sub">{s.note}</p>}
            {s.feed && (
              <div className="actions">
                <button className="seen" aria-pressed={fav} onClick={() => setFav(s.id, !fav)}>{fav ? "★ Favori" : "☆ Ajouter aux favoris"}</button>
                <button className="seen" aria-pressed={off} onClick={() => toggleHidden(s.id)}>{off ? "Masquée de l'accueil" : "Masquer de l'accueil"}</button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
