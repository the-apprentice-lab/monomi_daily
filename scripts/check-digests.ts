import { readdirSync, readFileSync } from "node:fs";
import type { Digest } from "./lib/types";

let bad = 0;
import { existsSync } from "node:fs";
const files = (existsSync("data/digests") ? readdirSync("data/digests") : []).filter((f) => f.endsWith(".json"));
for (const f of files) {
  const d = JSON.parse(readFileSync(`data/digests/${f}`, "utf8")) as Digest;
  const err = (m: string) => { console.error(`${f}: ${m}`); bad++; };
  if (f !== `${d.date}.json`) err("le nom doit être AAAA-MM-JJ.json et égal à date");
  if ((d.sections?.length ?? 0) < 3) err("au moins 3 sections");
  for (const s of d.sections ?? []) {
    if (!s.title || !s.theme || !s.say) err(`section incomplète : ${s.title}`);
    if ((s.text ?? "").length < 80) err(`texte trop court : ${s.title}`);
    if ((s.points?.length ?? 0) < 2 || s.points.length > 4) err(`2 à 4 points : ${s.title}`);
    if (!/^https?:\/\//.test(s.url ?? "")) err(`URL invalide : ${s.title}`);
    if (s.schema && !/^(flowchart|sequenceDiagram|timeline|mindmap)\b/.test(s.schema.mermaid ?? "")) err(`schéma Mermaid invalide : ${s.title}`);
  }
  if (!d.items?.length) err("aucun item");
  for (const it of d.items ?? []) if (!/^https?:\/\//.test(it.url)) err(`URL invalide : ${it.title}`);
  if (/—/.test(JSON.stringify(d))) err("tiret cadratin");
}
if (bad) process.exit(1);
console.log(`digests : ${files.length} fichier(s) ok`);
