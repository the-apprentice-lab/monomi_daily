import Feed from "@/components/Feed";
import HotTopics from "@/components/HotTopics";
import { articles, isMedia, sources } from "@/lib/data";
import { hotTopics } from "@/lib/hot";

export default function Home() {
  const news = articles.filter((a) => !isMedia(a.tags));
  return (
    <main>
      <h1 className="sr">Les nouvelles tech du jour</h1>
      <Feed articles={news} sources={sources.filter((s) => !isMedia(s.tags))}>
        <HotTopics topics={hotTopics(news)} />
      </Feed>
    </main>
  );
}
