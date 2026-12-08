"use client";
import { useEffect, useRef, useState } from "react";

// Lecture par la voix du navigateur (Web Speech API) : gratuit, hors ligne, aucune clé.
export default function Player({ paragraphs }: { paragraphs: string[] }) {
  const [playing, setPlaying] = useState(false);
  const [idx, setIdx] = useState(-1);
  const [rate, setRate] = useState(1);
  const [supported, setSupported] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState("");
  const stop = useRef(true);

  useEffect(() => {
    if (!("speechSynthesis" in window)) { setSupported(false); return; }
    const load = () => {
      const fr = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr"));
      setVoices(fr);
      setVoiceName((cur) => cur || fr[0]?.name || "");
    };
    load();
    speechSynthesis.addEventListener("voiceschanged", load);
    return () => { speechSynthesis.removeEventListener("voiceschanged", load); speechSynthesis.cancel(); };
  }, []);

  function speak(i: number) {
    if (stop.current || i >= paragraphs.length) { setPlaying(false); setIdx(-1); return; }
    setIdx(i);
    const u = new SpeechSynthesisUtterance(paragraphs[i]);
    u.lang = "fr-FR"; u.rate = rate;
    const v = voices.find((x) => x.name === voiceName);
    if (v) u.voice = v;
    u.onend = () => speak(i + 1);
    u.onerror = () => { setPlaying(false); setIdx(-1); };
    speechSynthesis.speak(u);
  }
  const start = () => { speechSynthesis.cancel(); stop.current = false; setPlaying(true); speak(Math.max(idx, 0)); };
  const pause = () => { stop.current = true; speechSynthesis.cancel(); setPlaying(false); };

  useEffect(() => {
    document.querySelectorAll(".script p").forEach((el, i) => el.classList.toggle("now", i === idx));
  }, [idx]);

  if (!supported) return <div className="card">Ton navigateur ne sait pas lire à voix haute. Le texte reste lisible ci-dessous.</div>;
  return (
    <div className="card player" role="group" aria-label="Lecteur audio du digest">
      <button className="btn" onClick={playing ? pause : start}>{playing ? "Pause" : idx > 0 ? "Reprendre" : "Écouter"}</button>
      <label className="sub">Vitesse{" "}
        <select value={rate} onChange={(e) => setRate(Number(e.target.value))}>
          {[0.8, 1, 1.15, 1.3, 1.5].map((r) => <option key={r} value={r}>{r}x</option>)}
        </select>
      </label>
      {voices.length > 1 && (
        <select aria-label="Voix" value={voiceName} onChange={(e) => setVoiceName(e.target.value)}>
          {voices.map((v) => <option key={v.name}>{v.name}</option>)}
        </select>
      )}
    </div>
  );
}
