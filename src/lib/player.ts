import type { MediaType } from "@/types/media";

// Adreste kullanılabilen yer tutucular: {id} {season} {episode} {start}(saniye)
export function playerUrl(type: MediaType, id: number, season = 1, episode = 1, start = 0) {
  const tpl =
    type === "movie"
      ? process.env.NEXT_PUBLIC_PLAYER_MOVIE_URL
      : process.env.NEXT_PUBLIC_PLAYER_TV_URL;
  if (!tpl) return null;
  return tpl
    .replace(/\{id\}/g, String(id))
    .replace(/\{season\}/g, String(season))
    .replace(/\{episode\}/g, String(episode))
    .replace(/\{start\}/g, String(Math.floor(start)));
}
