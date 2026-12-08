import Thumb from "@/components/Thumb";
import type { Article } from "../../scripts/lib/types";

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });

export default function Story({ article, source, read, onOpen }: { article: Article; source: string; read?: boolean; onOpen?: () => void }) {
  return (
    <a className={`story ${read ? "read" : ""}`} href={article.url} target="_blank" rel="noopener noreferrer" onClick={onOpen}>
      <Thumb src={article.image} label={source} />
      <div className="story-body">
        <p className="kicker">{source}<span>{day(article.date)}</span></p>
        <h3>{article.title}</h3>
        {article.summary && article.summary !== "Comments" && <p className="excerpt">{article.summary}</p>}
      </div>
    </a>
  );
}
