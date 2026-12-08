"use client";
import { useState } from "react";
import Link from "next/link";
import Story from "@/components/Story";
import { usePrefs } from "@/lib/prefs";
import type { Article, Source } from "../../scripts/lib/types";

export default function Favorites({ articles, sources }: { articles: Article[]; sources: Source[] }) {
  const { isFav, read } = usePrefs();
  const [unread, setUnread] = useState(false);
  const [count, setCount] = useState(24);
  const names = Object.fromEntries(sources.filter(isFav).map((s) => [s.id, s.name]));
  const list = articles.filter((a) => a.source in names && (!unread || !read.includes(a.id)));
  return (
    <>
      <p className="sub">{Object.keys(names).length} sources favorites. <Link href="/sources">Modifier</Link></p>
      <div className="themes">
        <button aria-pressed={!unread} onClick={() => setUnread(false)}>Tout</button>
        <button aria-pressed={unread} onClick={() => setUnread(true)}>Non lus</button>
      </div>
      <div className="river">{list.slice(0, count).map((a) => <Story key={a.id} article={a} source={names[a.source]} />)}</div>
      {list.length === 0 && <div className="card empty">Rien à afficher.</div>}
      {list.length > count && <button className="btn more" onClick={() => setCount(count + 24)}>Afficher plus</button>}
    </>
  );
}
