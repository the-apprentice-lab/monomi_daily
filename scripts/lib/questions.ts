export type Question = { id: string; ask: string; ok: (answer: string) => boolean };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const has = (...words: string[]) => (a: string) => words.every((w) => norm(a).includes(norm(w)));
const last = (a: string) => norm(a).trim().split(/\s+/).slice(-12).join(" ");

export const QUESTIONS: Question[] = [
  { id: "fr-capitale", ask: "Quelle est la capitale du Burkina Faso ? Réponds en un mot.", ok: has("ouagadougou") },
  { id: "fr-grammaire", ask: "Mets au passé composé : « Elles partent tôt ». Réponds par la phrase seule.", ok: (a) => /elles sont parties/.test(norm(a)) },
  { id: "fr-traduction", ask: "Traduis en français : « The deployment failed because the environment variable was missing ». Réponds par la phrase seule.", ok: (a) => /variable d.environnement/.test(norm(a)) && /(echou|a echoue)/.test(norm(a)) },
  { id: "calcul", ask: "Calcule 17 * 23. Réponds par le nombre seul.", ok: (a) => /\b391\b/.test(a) },
  { id: "logique", ask: "Alice est plus grande que Bruno, Bruno est plus grand que Chloé. Qui est la plus petite ? Réponds par un prénom.", ok: (a) => /chloe/.test(last(a)) },
  { id: "code-python", ask: "Écris une fonction Python `est_pair(n)` qui renvoie True si n est pair. Donne seulement le code.", ok: (a) => /def\s+est_pair\s*\(/.test(a) && /(%\s*2|&\s*1)/.test(a) },
  { id: "code-sql", ask: "Écris une requête SQL qui compte les lignes de la table `users`. Donne seulement la requête.", ok: (a) => /select\s+count\s*\(\s*(\*|1)\s*\)\s+from\s+users/i.test(a) },
  { id: "extraction", ask: "Dans « Facture n°4821 du 12/03/2026, montant 129,90 EUR », donne le montant et la devise séparés par un espace, rien d'autre.", ok: (a) => /129[,.]90\s*eur/i.test(a) },
  { id: "format-json", ask: "Réponds uniquement par un objet JSON avec les clés \"ville\" valant \"Lyon\" et \"pays\" valant \"France\".", ok: (a) => { try { const m = a.match(/\{[\s\S]*\}/); const j = m ? JSON.parse(m[0]) : null; return j?.ville === "Lyon" && j?.pays === "France"; } catch { return false; } } },
  { id: "consigne", ask: "Écris exactement trois mots, tous commençant par la lettre B, séparés par des virgules, sans autre texte.", ok: (a) => { const w = a.trim().replace(/[.\s]+$/, "").split(/\s*,\s*/); return w.length === 3 && w.every((x) => /^b/i.test(x.trim()) && !/\s/.test(x.trim())); } },
];
