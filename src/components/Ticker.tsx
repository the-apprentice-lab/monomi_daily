import type { Article } from "../../scripts/lib/types";

export default function Ticker({ articles }: { articles: Article[] }) {
  const items = (copy: boolean) => articles.map((a) => (
    <a key={`${copy}${a.id}`} href={a.url} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined} aria-hidden={copy || undefined}>{a.title}</a>
  ));
  return (
    <div className="ticker" aria-label="Derniers titres">
      <div>{items(false)}{items(true)}</div>
    </div>
  );
}
