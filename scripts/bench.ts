import { readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import type { BenchRun, Model } from "./lib/types";
import { QUESTIONS } from "./lib/questions";

const HOST = process.env.OLLAMA_HOST?.startsWith("http") ? process.env.OLLAMA_HOST : "http://127.0.0.1:11434";
const models = JSON.parse(readFileSync("data/models.json", "utf8")) as Model[];
const file = "data/bench/runs.json";

type Chat = { message?: { content?: string }; eval_count?: number; eval_duration?: number; load_duration?: number; prompt_eval_duration?: number };

async function ask(tag: string, prompt: string): Promise<Chat> {
  const res = await fetch(`${HOST}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model: tag, stream: false, think: false, messages: [{ role: "user", content: prompt }], options: { temperature: 0, num_predict: 400 } }),
  });
  if (!res.ok) throw new Error(`${tag} : HTTP ${res.status} ${await res.text()}`);
  return (await res.json()) as Chat;
}

async function memoryGb(tag: string): Promise<number | null> {
  try {
    const j = (await (await fetch(`${HOST}/api/ps`)).json()) as { models?: { name: string; size: number }[] };
    const m = j.models?.find((x) => x.name === tag || x.name.startsWith(`${tag}:`));
    return m ? Math.round((m.size / 1073741824) * 10) / 10 : null;
  } catch { return null; }
}

async function main() {
const args = process.argv.slice(2);
if (!args.length) {
  console.error("usage : npm run bench -- <étiquette ollama>=<id du modèle> [...]\nex. : npm run bench -- ministral-3:14b=ministral-3-14b");
  process.exit(1);
}

const runs = JSON.parse(readFileSync(file, "utf8")) as BenchRun[];
const machine = `${os.cpus()[0]?.model ?? "inconnu"}, ${Math.round(os.totalmem() / 1073741824)} Go`;

for (const arg of args) {
  const [tag, id] = arg.split("=");
  if (!id || !models.some((m) => m.id === id)) { console.error(`id de modèle inconnu pour ${arg}`); process.exit(1); }
  await ask(tag, "Bonjour");
  const details: BenchRun["details"] = [];
  let tokens = 0, ns = 0, first = 0;
  for (const q of QUESTIONS) {
    const r = await ask(tag, q.ask);
    tokens += r.eval_count ?? 0;
    ns += r.eval_duration ?? 0;
    first += (r.prompt_eval_duration ?? 0) / 1e6;
    details.push({ id: q.id, ok: q.ok(r.message?.content ?? "") });
    process.stdout.write(details.at(-1)!.ok ? "." : "x");
  }
  const run: BenchRun = {
    model: id, tag, date: new Date().toISOString().slice(0, 10), machine,
    tokensPerSecond: ns ? Math.round((tokens / (ns / 1e9)) * 10) / 10 : 0,
    firstTokenMs: Math.round(first / QUESTIONS.length),
    memoryGb: await memoryGb(tag),
    score: details.filter((d) => d.ok).length, total: details.length, details,
  };
  const i = runs.findIndex((r) => r.model === id && r.tag === tag);
  if (i >= 0) runs[i] = run; else runs.push(run);
  writeFileSync(file, JSON.stringify(runs, null, 2) + "\n");
  console.log(`\n${tag} : ${run.score}/${run.total}, ${run.tokensPerSecond} tokens/s, ${run.memoryGb ?? "?"} Go`);
}
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
