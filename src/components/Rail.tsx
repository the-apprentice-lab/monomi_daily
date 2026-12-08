"use client";
import { useRef } from "react";
import { motion } from "motion/react";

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
      <motion.div className="track" ref={track} initial={{ x: 120 }} whileInView={{ x: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}>{children}</motion.div>
    </section>
  );
}
