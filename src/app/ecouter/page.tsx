import { articles, sources } from "@/lib/data";
import type { Source } from "../../../scripts/lib/types";

const TOPICS = [
  ["ia", "Intelligence artificielle"],
  ["dev", "Développement"],
  ["ux", "UX"],
  ["devops", "DevOps"],
  ["infra", "Infrastructure"],
  ["data", "Bases de données"],
  ["monde", "La tech et le monde"],
];

const englishFirst = (a: Source, b: Source) => a.lang.localeCompare(b.lang);

function Show({ source }: { source: Source }) {
  const video = source.tags.includes("video");
  const latest = articles.filter((a) => a.source === source.id).slice(0, 3);
  return (
    <div className="card">
      <h3>{source.name}</h3>
      <div className="meta">
        <span className="chip pink">{video ? "vidéo" : "podcast"}</span>
        <span className="chip">{source.lang}</span>
        <a href={source.site} target="_blank" rel="noopener noreferrer">{video ? "Voir sur YouTube" : "Chercher sur Spotify"}</a>
      </div>
      {latest.map((a) => (
        <p key={a.id} style={{ margin: "6px 0 0" }}>
          <a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>
        </p>
      ))}
    </div>
  );
}

export default function Ecouter() {
  const media = sources.filter((s) => s.tags.includes("video") || s.tags.includes("podcast")).sort(englishFirst);
  return (
    <main>
      <h1>À écouter et à regarder</h1>
      <p className="sub">Chaînes YouTube et podcasts, avec leurs dernières sorties.</p>
      {TOPICS.map(([tag, label]) => (
        <section key={tag}>
          <h2 className="day">{label}</h2>
          {media.filter((s) => s.tags[0] === tag).map((s) => <Show key={s.id} source={s} />)}
        </section>
      ))}
    </main>
  );
}
