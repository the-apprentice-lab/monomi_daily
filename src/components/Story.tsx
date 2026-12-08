"use client";
import Thumb from "@/components/Thumb";
import { usePrefs } from "@/lib/prefs";
import type { Article } from "../../scripts/lib/types";

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });

export default function Story({ article, source }: { article: Article; source: string }) {
  const { read, markRead, toggleRead } = usePrefs();
  const seen = read.includes(article.id);
  const link = { href: article.url, target: "_blank", rel: "noopener noreferrer", onClick: () => markRead(article.id) };
  return (
    <article className={`story ${seen ? "read" : ""}`}>
      <a {...link} tabIndex={-1} aria-hidden="true"><Thumb src={article.image} label={source} /></a>
      <div className="story-body">
        <p className="kicker">{source}<span>{day(article.date)}</span></p>
        <h3><a {...link}>{article.title}</a></h3>
        {article.summary && article.summary !== "Comments" && <p className="excerpt">{article.summary}</p>}
        <button className="seen" aria-pressed={seen} onClick={() => toggleRead(article.id)}>{seen ? "✓ Déjà lu" : "Marquer comme lu"}</button>
      </div>
    </article>
  );
}
