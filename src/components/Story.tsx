"use client";
import { AnimatePresence, motion } from "motion/react";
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
        {article.summary && !/^(Comments$|Article URL:)/.test(article.summary) && <p className="excerpt">{article.summary}</p>}
        <motion.button className="seen" aria-pressed={seen} whileTap={{ scale: 0.95 }} onClick={() => toggleRead(article.id)}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={String(seen)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.14 }}>{seen ? "✓ Déjà lu" : "Marquer comme lu"}</motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </article>
  );
}
