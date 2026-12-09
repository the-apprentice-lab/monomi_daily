"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

const LINKS = [["/", "Articles"], ["/favoris", "Favoris"], ["/digest", "Digest"], ["/ecouter", "À écouter"], ["/modeles", "Modèles"], ["/sources", "Sources"]];

export default function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Navigation">
      {LINKS.map(([href, label]) => {
        const on = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined}>
            {label}
            {on && <motion.i layoutId="nav" className="mark" />}
          </Link>
        );
      })}
    </nav>
  );
}
