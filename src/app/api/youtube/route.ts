import { parseFeed } from "../../../../scripts/lib/parse";

const ID = /UC[\w-]{22}/;
const HEADERS = { "user-agent": "Mozilla/5.0 MonomiDaily", "accept-language": "fr", cookie: "SOCS=CAI" };

const fail = (error: string, status: number) => Response.json({ error }, { status });

async function channelId(input: string): Promise<string | null> {
  const direct = input.match(/^(?:https?:\/\/(?:www\.|m\.)?youtube\.com\/channel\/)?(UC[\w-]{22})\/?$/);
  if (direct) return direct[1];
  const handle = input.match(/^(?:(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/)?@?([\p{L}\p{N}._-]{2,60})(?:[/?].*)?$/u)?.[1];
  if (!handle) return null;
  const res = await fetch(`https://www.youtube.com/@${encodeURIComponent(handle)}`, { headers: HEADERS, cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (!res.ok) return null;
  const page = await res.text();
  return page.match(new RegExp(`<link rel="canonical" href="https://www\\.youtube\\.com/channel/(${ID.source})"`))?.[1] ?? null;
}

export async function GET(request: Request) {
  const input = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (!input || input.length > 200) return fail("Indique une chaîne.", 400);
  try {
    const id = await channelId(input);
    if (!id) return fail("Chaîne introuvable. Colle son adresse ou son @nom.", 404);
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, { headers: HEADERS, next: { revalidate: 1800 }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) return fail("YouTube ne répond pas pour cette chaîne.", 502);
    const xml = await res.text();
    const name = xml.match(/<title>([^<]*)<\/title>/)?.[1]?.replace(/&amp;/g, "&") ?? "Chaîne";
    const videos = parseFeed(xml).map((v) => ({ id: v.url, url: v.url, title: v.title, image: v.image, date: v.date, source: name }));
    return Response.json({ id, name, videos }, { headers: { "cache-control": "public, s-maxage=1800" } });
  } catch {
    return fail("YouTube ne répond pas. Réessaie dans un instant.", 502);
  }
}
