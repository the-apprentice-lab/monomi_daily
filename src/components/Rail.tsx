"use client";
import { useRef } from "react";

export default function Rail({ title, children }: { title: string; children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.85, behavior: "smooth" });
  return (
    <section className="rail">
      <header>
        <h2>{title}</h2>
        <button aria-label={`${title} : précédent`} onClick={() => move(-1)}>←</button>
        <button aria-label={`${title} : suivant`} onClick={() => move(1)}>→</button>
      </header>
      <div className="track" ref={track}>{children}</div>
    </section>
  );
}
