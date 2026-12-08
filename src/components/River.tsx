"use client";
import { AnimatePresence, motion } from "motion/react";
import Story from "@/components/Story";
import type { Article } from "../../scripts/lib/types";

export default function River({ articles, names }: { articles: Article[]; names: Record<string, string> }) {
  return (
    <div className="river">
      <AnimatePresence mode="popLayout" initial={false}>
        {articles.map((a) => (
          <motion.div key={a.id} layout="position" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -48 }}>
            <Story article={a} source={names[a.source] ?? a.source} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
