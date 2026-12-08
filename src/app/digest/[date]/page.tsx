import { notFound } from "next/navigation";
import Diagram from "@/components/Diagram";
import Player from "@/components/Player";
import Thumb from "@/components/Thumb";
import { articles, digestDates, readDigest } from "@/lib/data";

const bare = (url: string) => url.split("?")[0];

export const dynamicParams = false;
export function generateStaticParams() {
  return digestDates().map((date) => ({ date }));
}

export default async function DigestPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const d = readDigest(date);
  if (!d) notFound();
  const paragraphs = d.script.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return (
    <main>
      <h1>{new Date(d.date + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</h1>
      <ul className="badges">{d.themes?.map((t) => <li key={t}>{t}</li>)}</ul>
      <p className="sub">{d.intro}</p>
      <Player paragraphs={paragraphs} />
      <div className="diagrams">
        {d.schemas?.map((s) => <Diagram key={s.title} title={s.title} code={s.mermaid} />)}
      </div>
      <section className="script card" aria-label="Texte du digest">
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </section>
      <h2>Les liens</h2>
      <div className="grid">
        {d.items.map((it) => (
          <a className="story" key={it.url} href={it.url} target="_blank" rel="noopener noreferrer">
            <Thumb src={articles.find((a) => bare(a.url) === bare(it.url))?.image} label={new URL(it.url).hostname} />
            <div className="story-body">
              <h3>{it.title}</h3>
              <p className="sub">{it.why}</p>
            </div>
          </a>
        ))}
      </div>
    </main>
  );
}
