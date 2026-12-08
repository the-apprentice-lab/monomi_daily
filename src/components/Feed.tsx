"use client";
import { useState } from "react";
import { motion } from "motion/react";
import Tab from "@/components/Tab";
import Ticker from "@/components/Ticker";
import ArticleList from "@/components/ArticleList";
import Rail from "@/components/Rail";
import Story from "@/components/Story";
import { usePrefs } from "@/lib/prefs";
import { TOPICS } from "@/lib/topics";
import type { Article, Source } from "../../scripts/lib/types";

export default function Feed({ articles, sources, children }: { articles: Article[]; sources: Source[]; children?: React.ReactNode }) {
  const [theme, setThemeState] = useState("");
  const [touched, setTouched] = useState(false);
  const setTheme = (tag: string) => { setTouched(true); setThemeState(tag); };
  const { hidden } = usePrefs();
  const names = Object.fromEntries(sources.map((s) => [s.id, s.name]));
  const news = articles.filter((a) => !hidden.includes(a.source) && (!theme || a.tags.includes(theme)));
  const perSource = new Map<string, number>();
  const picks = news.filter((a) => {
    const n = perSource.get(a.source) ?? 0;
    if (!a.image || a.source === "devto-ai" || n >= (theme ? 8 : 3)) return false;
    perSource.set(a.source, n + 1);
    return true;
  });
  const front = picks.filter((a, i) => picks.findIndex((b) => b.source === a.source) === i).slice(0, 4);
  const used = new Set(front.map((a) => a.id));
  const rails = TOPICS.filter(([tag]) => !theme || tag === theme).map(([tag, label]) => {
    const list = picks.filter((a) => a.tags.includes(tag) && !used.has(a.id)).slice(0, 12);
    list.forEach((a) => used.add(a.id));
    return { tag, label, list };
  }).filter((r) => r.list.length > 0);
  const story = (a: Article) => <Story key={a.id} article={a} source={names[a.source] ?? a.source} />;

  return (
    <>
      <div className="themes" role="group" aria-label="Thèmes">
        {[["", "Tout"], ...TOPICS].map(([tag, label]) => (
          <Tab key={tag} on={theme === tag} group="theme" onClick={() => setTheme(tag)}>{label}</Tab>
        ))}
      </div>
      <Ticker articles={news.filter((a) => a.source !== "devto-ai").slice(0, 12)} />
      <motion.div key={theme} initial={touched ? { opacity: 0, y: 28 } : false} animate={{ opacity: 1, y: 0 }}>
        <div className="front">{front.map(story)}</div>
        {children}
        {rails.map((r) => <Rail key={r.tag} title={r.label}>{r.list.map(story)}</Rail>)}
      </motion.div>
      <h2 className="section-title">Tout le fil</h2>
      <ArticleList articles={news} sources={sources} />
    </>
  );
}
