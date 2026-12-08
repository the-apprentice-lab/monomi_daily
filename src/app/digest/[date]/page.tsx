import { notFound } from "next/navigation";
import Player from "@/components/Player";
import { digestDates, readDigest } from "@/lib/data";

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
      <p className="sub">{d.intro}</p>
      <Player paragraphs={paragraphs} />
      <section className="script card" aria-label="Texte du digest">
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </section>
      <h2>Les liens</h2>
      {d.items.map((it) => (
        <div className="card" key={it.url}>
          <h3><a href={it.url} target="_blank" rel="noopener noreferrer">{it.title}</a></h3>
          <p className="sub" style={{ margin: 0 }}>{it.why}</p>
        </div>
      ))}
    </main>
  );
}
