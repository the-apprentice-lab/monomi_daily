import Link from "next/link";
import HotTopics from "@/components/HotTopics";
import { articles, digestDates, isMedia } from "@/lib/data";
import { hotTopics } from "@/lib/hot";

export default function DigestIndex() {
  const dates = digestDates();
  return (
    <main>
      <h1>Digest du matin</h1>
      <p className="sub">Un résumé par jour, à lire ou à écouter.</p>
      {dates.length === 0 && (
        <div className="card empty">
          Pas encore de digest. Ouvre le dossier dans Claude Code et lance <code>/digest</code> : il lit les articles du jour et écrit le fichier du jour. Aucun crédit d'API n'est consommé.
        </div>
      )}
      {dates.map((d) => (
        <Link key={d} href={`/digest/${d}`} style={{ textDecoration: "none" }}>
          <div className="card">{new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
        </Link>
      ))}
      <HotTopics topics={hotTopics(articles.filter((a) => !isMedia(a.tags)))} />
    </main>
  );
}
