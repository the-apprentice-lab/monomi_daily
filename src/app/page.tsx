import ArticleList from "@/components/ArticleList";
import Rail from "@/components/Rail";
import Story from "@/components/Story";
import { articles, isMedia, sources } from "@/lib/data";
import { TOPICS } from "@/lib/topics";

export default function Home() {
  const written = sources.filter((s) => !isMedia(s.tags));
  const names = Object.fromEntries(written.map((s) => [s.id, s.name]));
  const news = articles.filter((a) => !isMedia(a.tags));
  const perSource = new Map<string, number>();
  const picks = news.filter((a) => {
    const n = perSource.get(a.source) ?? 0;
    perSource.set(a.source, n + 1);
    return a.image && a.source !== "devto-ai" && n < 3;
  });
  const front = picks.filter((a, i) => picks.findIndex((b) => b.source === a.source) === i).slice(0, 4);
  const used = new Set(front.map((a) => a.id));
  const rails = TOPICS.map(([tag, label]) => {
    const list = picks.filter((a) => a.tags.includes(tag) && !used.has(a.id)).slice(0, 12);
    list.forEach((a) => used.add(a.id));
    return { tag, label, list };
  }).filter((r) => r.list.length > 0);

  return (
    <main>
      <h1 className="sr">Les nouvelles tech du jour</h1>
      <div className="front">
        {front.map((a) => <Story key={a.id} article={a} source={names[a.source] ?? a.source} />)}
      </div>
      <div className="ticker">
        <div>
          {[0, 1].map((copy) => news.slice(0, 12).map((a) => (
            <a key={`${copy}-${a.id}`} href={a.url} target="_blank" rel="noopener noreferrer" aria-hidden={copy === 1} tabIndex={copy === 1 ? -1 : undefined}>{a.title}</a>
          )))}
        </div>
      </div>
      {rails.map(({ tag, label, list }) => (
        <Rail key={tag} title={label}>
          {list.map((a) => <Story key={a.id} article={a} source={names[a.source] ?? a.source} />)}
        </Rail>
      ))}
      <h2 className="section-title">Tout le fil</h2>
      <ArticleList articles={news} sources={written} />
    </main>
  );
}
