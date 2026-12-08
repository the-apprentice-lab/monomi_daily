import type { Hot } from "@/lib/hot";

export default function HotTopics({ topics }: { topics: Hot[] }) {
  const max = topics[0]?.sources ?? 1;
  return topics.length === 0 ? null : (
    <section className="hot">
      <h2 className="section-title">Sujets chauds</h2>
      {topics.map((t) => (
        <details key={t.term}>
          <summary>
            <b>{t.term}</b>
            <span className="bar"><i style={{ width: `${(t.sources / max) * 100}%` }} /></span>
            <small>{t.sources} sources</small>
          </summary>
          {t.articles.map((a) => <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>)}
        </details>
      ))}
    </section>
  );
}
