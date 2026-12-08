import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const date = process.argv[2] ?? readdirSync("data/digests").filter((f) => f.endsWith(".json")).sort().at(-1).slice(0, -5);
const digest = JSON.parse(readFileSync(`data/digests/${date}.json`, "utf8"));
const dir = ".video";
const assets = `${dir}/assets`;
const voice = process.env.VOICE ?? "Thomas";

rmSync(dir, { recursive: true, force: true });
mkdirSync(`${assets}/fonts`, { recursive: true });
mkdirSync("public/videos", { recursive: true });
copyFileSync("node_modules/gsap/dist/gsap.min.js", `${assets}/gsap.min.js`);
copyFileSync("public/icons/icon-512.png", `${assets}/logo.png`);
copyFileSync("node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2", `${assets}/fonts/title.woff2`);
copyFileSync("node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2", `${assets}/fonts/body.woff2`);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const day = new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

const scenes = [
  { say: `Bonjour. Voici ton digest du ${day}.`, kind: "intro" },
  ...digest.sections.map((s, i) => ({ ...s, kind: "topic", n: i + 1 })),
  { say: "C'est tout pour aujourd'hui. Le détail est dans l'article. Bonne journée.", kind: "outro" },
];

let start = 0;
scenes.forEach((s, i) => {
  const aiff = `${assets}/a${i}.aiff`;
  execFileSync("say", ["-v", voice, "-o", aiff, s.say]);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", aiff, "-ar", "48000", `${assets}/a${i}.wav`]);
  rmSync(aiff);
  s.voice = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${assets}/a${i}.wav`]).toString());
  s.start = start;
  s.duration = Math.round((s.voice + 1.2) * 100) / 100;
  start = Math.round((start + s.duration) * 100) / 100;
});
const total = start;

const markup = (s) => {
  if (s.kind === "intro") return `<img class="logo pop" src="assets/logo.png" alt=""><h1 class="in">Monomi <b>Daily</b></h1><p class="date in">${esc(day)}</p><ul class="tags">${digest.themes.map((t) => `<li class="in">${esc(t)}</li>`).join("")}</ul>`;
  if (s.kind === "outro") return `<img class="logo pop" src="assets/logo.png" alt=""><h1 class="in">Bonne <b>journée</b></h1><p class="date in">monomi-daily.vercel.app</p>`;
  return `<span class="num pop">${String(s.n).padStart(2, "0")}</span><p class="theme in">${esc(s.theme)}</p><h2 class="in">${esc(s.title)}</h2><ol>${s.points.map((p) => `<li class="point">${esc(p)}</li>`).join("")}</ol>`;
};

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<style>
@font-face { font-family: "T"; src: url("assets/fonts/title.woff2"); }
@font-face { font-family: "B"; src: url("assets/fonts/body.woff2"); font-weight: 400 700; }
html, body { margin: 0; background: #090b10; }
#root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #090b10; color: #eef2fa; font-family: "B"; }
.sun { position: absolute; width: 900px; height: 900px; right: -300px; top: -380px; border-radius: 50%; background: #ff4258; opacity: .16; }
.clip { position: absolute; inset: 0; }
.scene { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; padding: 0 180px; }
h1 { margin: 0; font: 400 140px/1.15 "T"; } h1 b { font-weight: 400; color: #ff4258; }
h2 { margin: 0 0 56px; max-width: 1400px; font: 400 78px/1.2 "T"; }
.logo { width: 220px; height: 220px; margin-bottom: 40px; }
.date { margin: 20px 0 44px; font-size: 52px; color: #b3bccd; }
.tags { display: flex; gap: 20px; flex-wrap: wrap; margin: 0; padding: 0; list-style: none; }
.tags li, .theme { padding: 12px 30px; border-radius: 99px; background: #17233f; color: #a9c9ff; font-size: 34px; font-weight: 700; }
.theme { align-self: flex-start; margin: 0 0 32px; }
ol { margin: 0; padding: 0; list-style: none; }
.point { display: flex; align-items: center; gap: 30px; margin-bottom: 30px; font-size: 52px; font-weight: 600; }
.point::before { content: ""; flex: none; width: 22px; height: 22px; background: #ff6ba0; transform: rotate(45deg); }
.num { position: absolute; right: 150px; bottom: 90px; font: 400 300px/1 "T"; color: #5b9bff; opacity: .28; }
.bar { position: absolute; left: 0; bottom: 0; width: 1920px; height: 12px; background: #5b9bff; transform-origin: left; }
</style></head>
<body>
<div id="root" data-composition-id="digest" data-width="1920" data-height="1080" data-start="0" data-duration="${total}">
<div class="sun" id="sun"></div>
${scenes.map((s, i) => `<div class="clip" id="c${i}" data-start="${s.start}" data-duration="${s.duration}" data-track-index="1"><div class="scene">${markup(s)}</div></div>`).join("\n")}
<div class="bar" id="bar"></div>
${scenes.map((s, i) => `<audio id="a${i}" src="assets/a${i}.wav" data-start="${(s.start + 0.35).toFixed(2)}" data-duration="${s.voice.toFixed(2)}" data-track-index="2" data-volume="1"></audio>`).join("\n")}
</div>
<script src="assets/gsap.min.js"></script>
<script>
const scenes = ${JSON.stringify(scenes.map((s) => ({ start: s.start, duration: s.duration, voice: s.voice })))};
const tl = gsap.timeline({ paused: true });
tl.fromTo("#bar", { scaleX: 0 }, { scaleX: 1, duration: ${total}, ease: "none" }, 0);
tl.fromTo("#sun", { x: 0, y: 0, scale: 1 }, { x: -500, y: 300, scale: 1.35, duration: ${total}, ease: "sine.inOut" }, 0);
scenes.forEach((s, i) => {
  const q = (sel) => document.querySelectorAll("#c" + i + " " + sel);
  const add = (sel, from, to, at) => { if (q(sel).length) tl.fromTo(q(sel), from, to, at); };
  add(".pop", { scale: 0.4, rotation: -12, opacity: 0 }, { scale: 1, rotation: 0, opacity: i && i < scenes.length - 1 ? 0.28 : 1, duration: 0.8, ease: "back.out(1.7)" }, s.start);
  add(".in", { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power3.out" }, s.start + 0.1);
  add(".point", { x: -90, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, stagger: s.voice / 4, ease: "power3.out" }, s.start + 0.9);
  if (i < scenes.length - 1) add(".scene", { x: 0, opacity: 1 }, { x: -120, opacity: 0, duration: 0.35, ease: "power2.in", immediateRender: false }, s.start + s.duration - 0.36);
});
window.__timelines = { digest: tl };
</script>
</body></html>
`;
writeFileSync(`${dir}/index.html`, html);

const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", DO_NOT_TRACK: "1" };
const out = `public/videos/${date}.mp4`;
execFileSync("npx", ["--yes", "hyperframes@0.10.23", "render", dir, "-o", `${process.cwd()}/${out}`, "--crf", "26"], { stdio: "inherit", env });
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "2", "-i", out, "-frames:v", "1", "-q:v", "4", `public/videos/${date}.jpg`]);
console.log(`${out} : ${total.toFixed(0)} s`);
