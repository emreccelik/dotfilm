import { list, tmdb } from "@/lib/tmdb";
import type { Media, MediaType } from "@/types/media";

export const hasBasics = (m: Media) => !!m.poster_path && !!m.overview;

type Season = { episodes?: { overview?: string }[] };

const enough = (s: Season) => {
  const eps = s.episodes ?? [];
  return eps.length > 0 && eps.filter((e) => !!e.overview).length / eps.length >= 0.5;
};

// Önce Türkçe, yoksa İngilizce bölüm konularına bakar
async function episodesOk(id: number) {
  try {
    if (enough(await tmdb<Season>(`/tv/${id}/season/1`))) return true;
    return enough(await tmdb<Season>(`/tv/${id}/season/1`, { language: "en-US" }));
  } catch {
    return false;
  }
}

export async function onlyUsable(items: Media[]): Promise<Media[]> {
  const base = items.filter(hasBasics);
  if (!process.env.TMDB_API_TOKEN?.startsWith("eyJ")) return base;
  const ok = await Promise.all(base.map((m) => (m.media_type === "tv" ? episodesOk(m.id) : true)));
  return base.filter((_, i) => ok[i]);
}

type Params = Record<string, string | number | undefined>;

// Türkçe konusu boşsa İngilizce konuyu yedek olarak doldurur
async function pageWithFallback(path: string, params: Params, type: MediaType, page: number) {
  const [tr, en] = await Promise.all([
    list(path, { ...params, page }, type).catch(() => [] as Media[]),
    list(path, { ...params, page, language: "en-US" }, type).catch(() => [] as Media[]),
  ]);
  const enById = new Map(en.map((m) => [m.id, m] as const));
  return tr.map((m) => ({ ...m, overview: m.overview || enById.get(m.id)?.overview || "" }));
}

// Birkaç sayfa tarar, kullanılabilir olanları süzer, en fazla `max` yapım döndürür
export async function listUsable(path: string, params: Params, type: MediaType, pages = 2, max = 20) {
  const res = await Promise.all(Array.from({ length: pages }, (_, i) => pageWithFallback(path, params, type, i + 1)));
  const unique = Array.from(new Map(res.flat().map((m) => [m.id, m] as const)).values());
  return (await onlyUsable(unique)).slice(0, max);
}