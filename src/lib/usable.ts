import { tmdb } from "@/lib/tmdb";
import type { Media } from "@/types/media";

export const hasBasics = (m: Media) => !!m.poster_path && !!m.overview;

// Dizi: 1. sezonun bölümlerinde konu var mı?
async function episodesOk(id: number) {
  try {
    const s = await tmdb<{ episodes?: { overview?: string }[] }>(`/tv/${id}/season/1`);
    const eps = s.episodes ?? [];
    // Sıkı: every (hepsinde konu şart). Esnek: some (en az birinde konu yeter)
        // Bölümlerin en az yarısında konu varsa dizi kalır (0.5 yerine 1 yazarsan eskisi gibi sıkı olur)
    return eps.length > 0 && eps.filter((e) => !!e.overview).length / eps.length >= 0.5;
  } catch {
    return false;
  }
}

export async function onlyUsable(items: Media[]): Promise<Media[]> {
  const base = items.filter(hasBasics);
  if (!process.env.TMDB_API_TOKEN?.startsWith("eyJ")) return base; // örnek veri modunda bölüm kontrolü yok
  const ok = await Promise.all(base.map((m) => (m.media_type === "tv" ? episodesOk(m.id) : true)));
  return base.filter((_, i) => ok[i]);
}