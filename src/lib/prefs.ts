"use client";
import { useSyncExternalStore } from "react";

const READ = "monomi-daily.read.v1";
const PREFS = "monomi-daily.prefs.v1";

export type Media = { id: string; url: string; title: string; image?: string; date: string; source: string };
export type Saved = Media & { later?: boolean; seen?: number };
export type Channel = { id: string; name: string };

type Prefs = { read: string[]; fav: Record<string, boolean>; hidden: string[]; media: Record<string, Saved>; channels: Channel[] };
const empty: Prefs = { read: [], fav: {}, hidden: [], media: {}, channels: [] };
let cache: Prefs | null = null;
const listeners = new Set<() => void>();

function load(): Prefs {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS) ?? "{}");
    cache = { fav: saved.fav2 ?? {}, hidden: saved.hidden ?? [], media: saved.media ?? {}, channels: saved.channels ?? [], read: JSON.parse(localStorage.getItem(READ) ?? "[]") };
  } catch {
    cache = empty;
  }
  return cache!;
}

function save(next: Prefs) {
  cache = next;
  try {
    localStorage.setItem(READ, JSON.stringify(next.read));
    localStorage.setItem(PREFS, JSON.stringify({ fav2: next.fav, hidden: next.hidden, media: next.media, channels: next.channels }));
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  const sync = () => { cache = null; l(); };
  listeners.add(l);
  window.addEventListener("storage", sync);
  return () => { listeners.delete(l); window.removeEventListener("storage", sync); };
};

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

function keep(item: Media, change: Partial<Saved>) {
  const media = { ...load().media };
  const next: Saved = { ...media[item.id], id: item.id, url: item.url, title: item.title, image: item.image, date: item.date, source: item.source, ...change };
  if (next.later || next.seen) media[item.id] = next;
  else delete media[item.id];
  save({ ...load(), media });
}

export function usePrefs() {
  const prefs = useSyncExternalStore(subscribe, load, () => empty);
  return {
    ...prefs,
    openMedia: (item: Media) => keep(item, { seen: Date.now(), later: false }),
    toggleLater: (item: Media) => keep(item, { later: !load().media[item.id]?.later }),
    toggleSeen: (item: Media) => keep(item, load().media[item.id]?.seen ? { seen: undefined } : { seen: Date.now(), later: false }),
    addChannel: (c: Channel) => save({ ...load(), channels: [...load().channels.filter((x) => x.id !== c.id), c] }),
    removeChannel: (id: string) => save({ ...load(), channels: load().channels.filter((x) => x.id !== id) }),
    isFav: (s: { id: string; fav?: boolean }) => prefs.fav[s.id] ?? s.fav ?? false,
    toggleRead: (id: string) => save({ ...load(), read: toggle(load().read, id) }),
    markRead: (id: string) => { if (!load().read.includes(id)) save({ ...load(), read: [...load().read, id] }); },
    toggleHidden: (id: string) => save({ ...load(), hidden: toggle(load().hidden, id) }),
    setFav: (id: string, value: boolean) => save({ ...load(), fav: { ...load().fav, [id]: value } }),
  };
}
