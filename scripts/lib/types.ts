export type Source = {
  id: string; name: string; site: string; feed?: string;
  tags: string[]; lang: "fr" | "en"; note?: string; fav?: boolean;
};
export type Article = {
  id: string; source: string; title: string; url: string;
  date: string; // ISO
  summary: string; tags: string[]; fetched: string; image?: string;
};
export type Health = Record<string, { ok: boolean; at: string; count: number; error?: string }>;
export type DigestItem = { title: string; url: string; why: string };
export type DigestSchema = { title: string; mermaid: string };
export type DigestSection = { title: string; theme: string; text: string; url: string; points: string[]; say: string; schema?: DigestSchema };
export type Digest = {
  sections: DigestSection[];
  themes?: string[];
  date: string; // YYYY-MM-DD
  intro: string;
  items: DigestItem[];
};
