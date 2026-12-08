import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import Diagram from "@/components/Diagram";
import Player from "@/components/Player";
import Thumb from "@/components/Thumb";
import { articles, digestDates, readDigest } from "@/lib/data";

const bare = (url: string) => url.split("?")[0];
const split = (text: string) => text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
const imageFor = (url: string) => {
  const image = articles.find((a) => bare(a.url) === bare(url))?.image;
  return image?.includes("avatars.githubusercontent.com") ? undefined : image;
};

export const dynamicParams = false;
export function generateStaticParams() {
  return digestDates().map((date) => ({ date }));
}

export default async function DigestPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const d = readDigest(date);
  if (!d) notFound();
  const hasVideo = fs.existsSync(path.join(process.cwd(), "public", "videos", `${date}.mp4`));
  const covered = new Set(d.sections.map((s) => bare(s.url)));
  const others = d.items.filter((it) => !covered.has(bare(it.url)));
  return (
    <main className="article">
      <h1>{new Date(d.date + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</h1>
      <p className="lead">{d.intro}</p>
      <nav aria-label="Sommaire">
        <ol className="toc">{d.sections.map((s, i) => <li key={s.title}><a href={`#s${i}`}>{s.title}</a></li>)}</ol>
      </nav>
      {hasVideo && <video className="film" controls preload="metadata" playsInline src={`/videos/${date}.mp4`} poster={`/videos/${date}.jpg`} />}
      <Player paragraphs={d.sections.flatMap((s) => split(s.text))} />
      <div className="script">
        {d.sections.map((s, i) => (
          <section key={s.title} id={`s${i}`}>
            <ul className="badges"><li>{s.theme}</li></ul>
            <h2>{s.title}</h2>
            {imageFor(s.url) && <Thumb src={imageFor(s.url)} label={s.theme} />}
            {split(s.text).map((p) => <p key={p}>{p}</p>)}
            {s.schema && <Diagram title={s.schema.title} code={s.schema.mermaid} />}
            <a className="source-link" href={s.url} target="_blank" rel="noopener noreferrer">Lire la source sur {new URL(s.url).hostname.replace("www.", "")} →</a>
          </section>
        ))}
      </div>
      {others.length > 0 && (
        <>
          <h2>Aussi aujourd&apos;hui</h2>
          <ul className="others">
            {others.map((it) => (
              <li key={it.url}>
                <a href={it.url} target="_blank" rel="noopener noreferrer">{it.title}</a>
                <span>{it.why}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
