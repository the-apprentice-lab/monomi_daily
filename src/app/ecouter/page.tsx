import Rail from "@/components/Rail";
import Story from "@/components/Story";
import { articles, isMedia, sources } from "@/lib/data";
import { TOPICS } from "@/lib/topics";

export default function Ecouter() {
  const media = sources.filter((s) => isMedia(s.tags)).sort((a, b) => a.lang.localeCompare(b.lang));
  return (
    <main>
      <h1>À écouter et à regarder</h1>
      {TOPICS.map(([tag, label]) => {
        const shows = media.filter((s) => s.tags[0] === tag);
        const latest = shows.flatMap((s) => articles.filter((a) => a.source === s.id).slice(0, 3));
        return shows.length === 0 ? null : (
          <div key={tag}>
            <Rail title={label}>
              {latest.map((a) => <Story key={a.id} article={a} source={shows.find((s) => s.id === a.source)!.name} />)}
            </Rail>
            <p className="shows">
              {shows.map((s) => (
                <a key={s.id} className="chip" href={s.site} target="_blank" rel="noopener noreferrer">
                  {s.name} · {s.tags.includes("video") ? "YouTube" : "Spotify"}
                </a>
              ))}
            </p>
          </div>
        );
      })}
    </main>
  );
}
