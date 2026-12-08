"use client";
import { motion } from "motion/react";

export default function Tab({ on, group, onClick, children }: { on: boolean; group: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button aria-pressed={on} onClick={onClick}>
      {children}
      {on && <motion.i layoutId={group} className="mark" />}
    </button>
  );
}
