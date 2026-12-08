import type { Article } from "../../scripts/lib/types";

const STOP = new Set(("the and for with from that this your you how why what when are was will can new now more into over about its it's has have not but all one just out our their them they than then using use used build building first like get make made best guide week today year after before without under says could would should being been also only most some very ai ia data cost app apps tech agent agents model models code software open news company says launch launches way work here still actually real " +
  "les des une pour avec dans sur par pas plus vos votre notre nos aux ces ses son leur est sont qui que quoi comment pourquoi tout tous cette vous nous elle ils mais comme fait faire sans sous après avant chez entre deux trois").split(" "));

export type Hot = { term: string; sources: number; articles: Article[] };

export function hotTopics(articles: Article[], limit = 8): Hot[] {
  const newest = Math.max(...articles.map((a) => new Date(a.date).getTime()));
  const recent = articles.filter((a) => newest - new Date(a.date).getTime() < 48 * 3600000);
  const byTerm = new Map<string, { label: string; list: Article[] }>();
  for (const a of recent) {
    const words = new Map<string, string>();
    for (const w of a.title.match(/[\p{L}][\p{L}\p{N}.+-]*[\p{L}\p{N}+]|[A-Z]{2}/gu) ?? []) {
      const key = w.toLowerCase();
      if ((key.length > 2 || w === w.toUpperCase()) && !STOP.has(key)) words.set(key, w);
    }
    for (const [key, label] of words) {
      const entry = byTerm.get(key) ?? { label, list: [] };
      entry.list.push(a);
      byTerm.set(key, entry);
    }
  }
  return [...byTerm.values()]
    .map((e) => ({ term: e.label, sources: new Set(e.list.map((a) => a.source)).size, articles: e.list.slice(0, 3) }))
    .filter((h) => h.sources >= 3)
    .sort((a, b) => b.sources - a.sources)
    .slice(0, limit);
}
