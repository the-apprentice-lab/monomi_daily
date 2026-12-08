"use client";
import { useState } from "react";

export default function Thumb({ src, label }: { src?: string; label: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="thumb">
      {src && !broken
        ? <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
        : <span aria-hidden="true">{label}</span>}
    </div>
  );
}
