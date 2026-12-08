import ArticleList from "@/components/ArticleList";
import { articles, isMedia, sources } from "@/lib/data";

export default function Home() {
  return (
    <main>
      <h1>Ce qui se passe aujourd'hui</h1>
      <p className="sub">Tous les articles des sources suivies, du plus récent au plus ancien.</p>
      <ArticleList articles={articles.filter((a) => !isMedia(a.tags))} sources={sources.filter((s) => !isMedia(s.tags))} />
    </main>
  );
}
