"use client";
import { useMemo, useState } from "react";
import type { BenchRun, Model, Region } from "../../scripts/lib/types";
import Tab from "./Tab";

const REGIONS: [Region | "all", string][] = [["all", "Tous"], ["fr", "France"], ["us", "États-Unis"], ["cn", "Chine"], ["af", "Afrique"]];
const SORTS = [["price", "Prix de sortie"], ["context", "Contexte"], ["name", "Nom"]] as const;
const WHERE: Record<Region, string> = { fr: "France", us: "États-Unis", cn: "Chine", af: "Afrique" };
const MODAL: Record<string, string> = { text: "texte", image: "image", audio: "audio", video: "vidéo" };

const money = (n: number | null) => (n === null ? "n.i." : `${n.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} $`);
const ctx = (n: number | null) => (n === null ? "n.i." : n >= 1e6 ? `${(n / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} M` : `${Math.round(n / 1000)} k`);

export default function ModelBoard({ models, runs }: { models: Model[]; runs: BenchRun[] }) {
  const [region, setRegion] = useState<Region | "all">("all");
  const [kind, setKind] = useState<"all" | "open" | "closed">("all");
  const [multi, setMulti] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<(typeof SORTS)[number][0]>("price");

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return models
      .filter((m) => (region === "all" || m.region === region)
        && (kind === "all" || (kind === "open") === m.open)
        && (!multi || (m.inputs?.length ?? 0) > 1)
        && (!needle || `${m.name} ${m.maker} ${m.focus}`.toLowerCase().includes(needle)))
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        const key = sort === "price" ? "priceOut" : "context";
        const x = a[key], y = b[key];
        if (x === null && y === null) return a.name.localeCompare(b.name);
        if (x === null) return 1;
        if (y === null) return -1;
        return sort === "price" ? x - y : y - x;
      });
  }, [models, region, kind, multi, q, sort]);

  const priced = list.filter((m) => m.priceOut !== null);
  const max = Math.max(...priced.map((m) => m.priceOut ?? 0), 1);
  const localRuns = runs.filter((r) => models.some((m) => m.id === r.model));

  return (
    <>
      <div className="themes" role="group" aria-label="Région">
        {REGIONS.map(([id, label]) => <Tab key={id} group="mreg" on={region === id} onClick={() => setRegion(id)}>{label}</Tab>)}
      </div>
      <div className="filters">
        <input type="search" placeholder="Chercher un modèle ou un éditeur" aria-label="Chercher" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Licence" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
          <option value="all">Ouverts et fermés</option>
          <option value="open">Poids ouverts</option>
          <option value="closed">Fermés</option>
        </select>
        <select aria-label="Tri" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
          {SORTS.map(([id, label]) => <option key={id} value={id}>Trier : {label}</option>)}
        </select>
        <button className={`btn ghost${multi ? " on" : ""}`} aria-pressed={multi} onClick={() => setMulti(!multi)}>Multimodal</button>
      </div>

      {priced.length > 0 && (
        <section className="mbars" aria-label="Prix de sortie par million de tokens">
          <h2>Prix de sortie</h2>
          <p className="sub">Dollars par million de tokens générés, tarif standard. Échelle racine pour que les petits prix restent lisibles.</p>
          <p className="legend"><i className="dot us" />États-Unis <i className="dot fr" />France <i className="dot cn" />Chine <i className="dot af" />Afrique</p>
          <svg viewBox={`0 0 760 ${priced.length * 30 + 4}`} role="img" aria-label="Barres des prix de sortie">
            {priced.map((m, i) => {
              const w = Math.max(3, Math.sqrt((m.priceOut ?? 0) / max) * 430);
              return (
                <g key={m.id} transform={`translate(0 ${i * 30 + 2})`}>
                  <text x="0" y="17" className="mt">{m.name}</text>
                  <rect x="210" y="3" width={w} height="20" rx="3" className={`mb ${m.region}`} />
                  <text x={216 + w} y="17" className="mv">{money(m.priceOut)}</text>
                </g>
              );
            })}
          </svg>
        </section>
      )}

      <h2>{list.length} modèle{list.length > 1 ? "s" : ""}</h2>
      {list.length === 0 && <p className="empty">Aucun modèle avec ces filtres.</p>}
      <div className="mlist">
        {list.map((m) => (
          <article key={m.id} className="mrow">
            <header>
              <h3>{m.name}</h3>
              <div className="meta">
                <span>{m.maker}</span>
                <span className={`chip ${m.region === "us" ? "green" : m.region === "fr" ? "pink" : m.region === "cn" ? "red" : ""}`}>{WHERE[m.region]}</span>
                <span className="chip">{m.open ? "Poids ouverts" : "Fermé"}</span>
              </div>
            </header>
            <p className="focus">{m.focus}</p>
            <dl>
              <div><dt>Entrée</dt><dd>{money(m.priceIn)}</dd></div>
              <div><dt>Sortie</dt><dd>{money(m.priceOut)}</dd></div>
              <div><dt>Contexte</dt><dd>{ctx(m.context)}</dd></div>
              <div><dt>Taille</dt><dd>{m.params ?? "n.i."}</dd></div>
              <div><dt>Entrées</dt><dd>{m.inputs ? m.inputs.map((x) => MODAL[x]).join(", ") : "n.i."}</dd></div>
              <div><dt>Licence</dt><dd>{m.license ?? (m.open ? "n.i." : "propriétaire")}</dd></div>
            </dl>
            {m.note && <p className="note">{m.note}</p>}
            <p className="meta">
              <a href={m.source} target="_blank" rel="noopener noreferrer">Source officielle</a>
              <span>lue le {m.checked}</span>
            </p>
          </article>
        ))}
      </div>

      <section className="mbench">
        <h2>Mesures sur ma machine</h2>
        {localRuns.length === 0 ? (
          <p className="sub">Aucune mesure pour l'instant. Lancer <code>npm run bench -- étiquette-ollama=id-du-modèle</code> sur le Mac : vitesse en tokens par seconde, mémoire et 10 questions fixes corrigées automatiquement.</p>
        ) : (
          <div className="mlist">
            {localRuns.map((r) => (
              <article key={`${r.model}-${r.tag}`} className="mrow">
                <header><h3>{models.find((m) => m.id === r.model)?.name}</h3><div className="meta"><span>{r.tag}</span><span>{r.date}</span></div></header>
                <dl>
                  <div><dt>Questions</dt><dd>{r.score} / {r.total}</dd></div>
                  <div><dt>Vitesse</dt><dd>{r.tokensPerSecond} tok/s</dd></div>
                  <div><dt>Mémoire</dt><dd>{r.memoryGb === null ? "n.i." : `${r.memoryGb} Go`}</dd></div>
                  <div><dt>1er mot</dt><dd>{r.firstTokenMs} ms</dd></div>
                </dl>
                <p className="meta">{r.machine}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
