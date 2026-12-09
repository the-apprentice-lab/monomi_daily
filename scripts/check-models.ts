import { readFileSync } from "node:fs";
import type { BenchRun, Model } from "./lib/types";

const models = JSON.parse(readFileSync("data/models.json", "utf8")) as Model[];
const runs = JSON.parse(readFileSync("data/bench/runs.json", "utf8")) as BenchRun[];
let bad = 0;
const err = (m: string) => { console.error(`models: ${m}`); bad++; };
const ids = new Set<string>();
for (const m of models) {
  if (ids.has(m.id)) err(`doublon : ${m.id}`);
  ids.add(m.id);
  if (!["fr", "us", "cn", "af"].includes(m.region)) err(`région invalide : ${m.id}`);
  if (!/^https:\/\//.test(m.source)) err(`source manquante : ${m.id}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.checked)) err(`date de vérification : ${m.id}`);
  if ((m.priceIn === null) !== (m.priceOut === null)) err(`prix incomplet : ${m.id}`);
  for (const p of [m.priceIn, m.priceOut]) if (p !== null && !(p >= 0)) err(`prix invalide : ${m.id}`);
  if (m.context !== null && !(m.context > 0)) err(`contexte invalide : ${m.id}`);
  if (!m.focus) err(`spécialité manquante : ${m.id}`);
  if (/—/.test(JSON.stringify(m))) err(`tiret cadratin : ${m.id}`);
}
for (const r of runs) if (!ids.has(r.model)) err(`mesure pour un modèle inconnu : ${r.model}`);
if (bad) process.exit(1);
console.log(`modèles : ${models.length} fiches, ${runs.length} mesure(s) ok`);
