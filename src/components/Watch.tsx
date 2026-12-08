"use client";
import { useEffect, useState, type FormEvent } from "react";
import MediaCard from "@/components/MediaCard";
import Rail from "@/components/Rail";
import Tab from "@/components/Tab";
import { usePrefs, type Channel, type Media } from "@/lib/prefs";

export type Group = { tag: string; label: string; items: Media[]; shows: { id: string; name: string; site: string; video: boolean }[] };

type Result = { id: string; name: string; videos: Media[] };

async function load(q: string): Promise<Result> {
  const res = await fetch(`/api/youtube?q=${encodeURIComponent(q)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function Channels({ builtIn }: { builtIn: Channel[] }) {
  const { channels, addChannel, removeChannel } = usePrefs();
  const [input, setInput] = useState("");
  const [current, setCurrent] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const mine = channels.map((c) => c.id);
  const all = [...channels, ...builtIn.filter((c) => !mine.includes(c.id))];

  useEffect(() => {
    if (!current) return;
    let alive = true;
    setBusy(true);
    setError("");
    load(current)
      .then((r) => { if (alive) setResult(r); })
      .catch((e: Error) => { if (alive) { setResult(null); setError(e.message); } })
      .finally(() => { if (alive) setBusy(false); });
    return () => { alive = false; };
  }, [current]);

  async function add(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await load(input.trim());
      addChannel({ id: r.id, name: r.name });
      setResult(r);
      setCurrent(r.id);
      setInput("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className="filters" onSubmit={add}>
        <input type="search" placeholder="Adresse ou @nom d'une chaîne YouTube" aria-label="Chaîne YouTube à ajouter" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn" disabled={busy || !input.trim()}>Ajouter la chaîne</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="channels" role="group" aria-label="Chaînes">
        {all.map((c) => (
          <button key={c.id} className="seen" aria-pressed={current === c.id} onClick={() => setCurrent(c.id)}>{c.name}</button>
        ))}
      </div>
      {busy && <p className="sub" role="status">Chargement…</p>}
      {!current && <p className="empty">Choisis une chaîne pour voir ses vidéos, ou ajoute la tienne.</p>}
      {result && result.id === current && (
        <>
          <h2 className="section-title">{result.name}</h2>
          {mine.includes(result.id) && <button className="seen" onClick={() => { removeChannel(result.id); setCurrent(""); }}>Retirer de mes chaînes</button>}
          <div className="river">{result.videos.map((v) => <div key={v.id}><MediaCard item={v} /></div>)}</div>
        </>
      )}
    </>
  );
}

export default function Watch({ groups, builtIn }: { groups: Group[]; builtIn: Channel[] }) {
  const { media } = usePrefs();
  const [tab, setTab] = useState("new");
  const saved = Object.values(media);
  const later = saved.filter((m) => m.later);
  const seen = saved.filter((m) => m.seen).sort((a, b) => b.seen! - a.seen!);
  const tabs = [["new", "Nouveautés"], ["channels", "Chaînes YouTube"], ["later", `À voir (${later.length})`], ["seen", `Déjà vus (${seen.length})`]];
  const list = tab === "later" ? later : seen;

  return (
    <>
      <div className="themes" role="group" aria-label="Vues">
        {tabs.map(([id, label]) => <Tab key={id} on={tab === id} group="watch" onClick={() => setTab(id)}>{label}</Tab>)}
      </div>
      {tab === "new" && groups.map((g) => (
        <div key={g.tag}>
          <Rail title={g.label}>{g.items.map((it) => <MediaCard key={it.id} item={it} />)}</Rail>
          <p className="shows">
            {g.shows.map((s) => <a key={s.id} className="chip" href={s.site} target="_blank" rel="noopener noreferrer">{s.name} · {s.video ? "YouTube" : "Spotify"}</a>)}
          </p>
        </div>
      ))}
      {tab === "channels" && <Channels builtIn={builtIn} />}
      {(tab === "later" || tab === "seen") && (
        list.length === 0
          ? <p className="empty">{tab === "later" ? "Rien de côté. Utilise « + À voir » sur une vidéo ou un épisode." : "Rien pour l'instant."}</p>
          : <div className="river">{list.map((m) => <div key={m.id}><MediaCard item={m} /></div>)}</div>
      )}
    </>
  );
}
