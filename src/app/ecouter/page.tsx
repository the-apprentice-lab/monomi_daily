import Watch from "@/components/Watch";
import { articles, isMedia, sources } from "@/lib/data";
import { TOPICS } from "@/lib/topics";

export default function Ecouter() {
  const media = sources.filter((s) => isMedia(s.tags)).sort((a, b) => a.lang.localeCompare(b.lang));
  const groups = TOPICS.map(([tag, label]) => {
    const shows = media.filter((s) => s.tags[0] === tag);
    return {
      tag,
      label,
      shows: shows.map((s) => ({ id: s.id, name: s.name, site: s.site, video: s.tags.includes("video") })),
      items: shows.flatMap((s) =>
        articles.filter((a) => a.source === s.id).slice(0, 3)
          .map((a) => ({ id: a.url, url: a.url, title: a.title, image: a.image, date: a.date, source: s.name }))),
    };
  }).filter((g) => g.shows.length > 0);
  const builtIn = media.flatMap((s) => {
    const id = s.feed?.match(/channel_id=(UC[\w-]{22})/)?.[1];
    return id ? [{ id, name: s.name }] : [];
  });
  return (
    <main>
      <h1>À écouter et à regarder</h1>
      <Watch groups={groups} builtIn={builtIn} />
    </main>
  );
}
