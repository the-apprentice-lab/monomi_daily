import { readdirSync, readFileSync } from "node:fs";
import type { Digest } from "./lib/types";

let bad = 0;
import { existsSync } from "node:fs";
const files = (existsSync("data/digests") ? readdirSync("data/digests") : []).filter((f) => f.endsWith(".json"));
for (const f of files) {
  const d = JSON.parse(readFileSync(`data/digests/${f}`, "utf8")) as Digest;
  const err = (m: string) => { console.error(`${f}: ${m}`); bad++; };
  if (f !== `${d.date}.json`) err("le nom doit être AAAA-MM-JJ.json et égal à date");
  if (!d.script || d.script.length < 200) err("script trop court");
  if (!d.items?.length) err("aucun item");
  for (const it of d.items ?? []) if (!/^https?:\/\//.test(it.url)) err(`URL invalide : ${it.title}`);
  for (const s of d.schemas ?? []) if (!/^(flowchart|sequenceDiagram|timeline|mindmap)\b/.test(s.mermaid ?? "")) err(`schéma Mermaid invalide : ${s.title}`);
  if (/—/.test(JSON.stringify(d))) err("tiret cadratin");
}
if (bad) process.exit(1);
console.log(`digests : ${files.length} fichier(s) ok`);
