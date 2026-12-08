"use client";
import { MotionConfig } from "motion/react";

export default function Motion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>{children}</MotionConfig>;
}
