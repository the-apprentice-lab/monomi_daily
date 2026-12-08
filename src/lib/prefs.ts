"use client";
import { useSyncExternalStore } from "react";

const READ = "monomi-daily.read.v1";
const PREFS = "monomi-daily.prefs.v1";

type Prefs = { read: string[]; fav: Record<string, boolean>; hidden: string[] };
const empty: Prefs = { read: [], fav: {}, hidden: [] };
let cache: Prefs | null = null;
const listeners = new Set<() => void>();

function load(): Prefs {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS) ?? "{}");
    cache = { fav: saved.fav2 ?? {}, hidden: saved.hidden ?? [], read: JSON.parse(localStorage.getItem(READ) ?? "[]") };
  } catch {
    cache = empty;
  }
  return cache!;
}

function save(next: Prefs) {
  cache = next;
  try {
    localStorage.setItem(READ, JSON.stringify(next.read));
    localStorage.setItem(PREFS, JSON.stringify({ fav2: next.fav, hidden: next.hidden }));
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

export function usePrefs() {
  const prefs = useSyncExternalStore(subscribe, load, () => empty);
  return {
    ...prefs,
    isFav: (s: { id: string; fav?: boolean }) => prefs.fav[s.id] ?? s.fav ?? false,
    toggleRead: (id: string) => save({ ...load(), read: toggle(load().read, id) }),
    markRead: (id: string) => { if (!load().read.includes(id)) save({ ...load(), read: [...load().read, id] }); },
    toggleHidden: (id: string) => save({ ...load(), hidden: toggle(load().hidden, id) }),
    setFav: (id: string, value: boolean) => save({ ...load(), fav: { ...load().fav, [id]: value } }),
  };
}
