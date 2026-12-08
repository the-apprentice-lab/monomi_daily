"use client";
import Thumb from "@/components/Thumb";
import { usePrefs, type Media } from "@/lib/prefs";

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });

export default function MediaCard({ item }: { item: Media }) {
  const { media, openMedia, toggleLater, toggleSeen } = usePrefs();
  const later = Boolean(media[item.id]?.later);
  const seen = Boolean(media[item.id]?.seen);
  const link = { href: item.url, target: "_blank", rel: "noopener noreferrer", onClick: () => openMedia(item) };
  return (
    <article className={`story ${seen ? "read" : ""}`}>
      <a {...link} tabIndex={-1} aria-hidden="true"><Thumb src={item.image} label={item.source} /></a>
      <div className="story-body">
        <p className="kicker">{item.source}<span>{day(item.date)}</span></p>
        <h3><a {...link}>{item.title}</a></h3>
        <div className="actions">
          <button className="seen" aria-pressed={later} onClick={() => toggleLater(item)}>{later ? "✓ Dans À voir" : "+ À voir"}</button>
          <button className="seen" aria-pressed={seen} onClick={() => toggleSeen(item)}>{seen ? "✓ Vu" : "Marquer vu"}</button>
        </div>
      </div>
    </article>
  );
}
