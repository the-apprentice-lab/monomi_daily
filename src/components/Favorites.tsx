"use client";
import { useState } from "react";
import Link from "next/link";
import Tab from "@/components/Tab";
import River from "@/components/River";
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
        <Tab on={!unread} group="fav" onClick={() => setUnread(false)}>Tout</Tab>
        <Tab on={unread} group="fav" onClick={() => setUnread(true)}>Non lus</Tab>
      </div>
      <River articles={list.slice(0, count)} names={names} />
      {list.length === 0 && <div className="card empty">Rien à afficher.</div>}
      {list.length > count && <button className="btn more" onClick={() => setCount(count + 24)}>Afficher plus</button>}
    </>
  );
}
