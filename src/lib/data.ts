import articlesJson from "../../data/articles.json";
import sourcesJson from "../../data/sources.json";
import healthJson from "../../data/health.json";
import type { Article, Digest, Health, Source } from "../../scripts/lib/types";
import fs from "node:fs";
import path from "node:path";

export const articles = articlesJson as Article[];
export const sources = sourcesJson as Source[];
export const health = healthJson as Health;
export const isMedia = (tags: string[]) => tags.includes("video") || tags.includes("podcast");

const dir = path.join(process.cwd(), "data", "digests");

export function digestDates(): string[] {
  try {
    return fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort().reverse();
  } catch {
    return []; // dossier absent : aucun digest pour l'instant
  }
}
export function readDigest(date: string): Digest | null {
  try { return JSON.parse(fs.readFileSync(path.join(dir, `${date}.json`), "utf8")) as Digest; } catch { return null; }
}

import modelsJson from "../../data/models.json";
import benchJson from "../../data/bench/runs.json";
import type { BenchRun, Model } from "../../scripts/lib/types";

export const models = modelsJson as Model[];
export const benchRuns = benchJson as BenchRun[];
