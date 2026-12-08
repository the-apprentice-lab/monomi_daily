"use client";
import { motion } from "motion/react";
import type { Hot } from "@/lib/hot";

export default function HotTopics({ topics }: { topics: Hot[] }) {
  const max = topics[0]?.sources ?? 1;
  return topics.length === 0 ? null : (
    <section className="hot">
      <h2 className="section-title">Sujets chauds</h2>
      {topics.map((t, i) => (
        <details key={t.term}>
          <summary>
            <b>{t.term}</b>
            <span className="bar"><motion.i style={{ width: `${(t.sources / max) * 100}%`, originX: 0 }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.05 }} /></span>
            <small>{t.sources} sources</small>
          </summary>
          {t.articles.map((a) => <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>)}
        </details>
      ))}
    </section>
  );
}
