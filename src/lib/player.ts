import type { MediaType } from "@/types/media";

export function playerUrl(type: MediaType, id: number, season = 1, episode = 1) {
  const tpl =
    type === "movie"
      ? process.env.NEXT_PUBLIC_PLAYER_MOVIE_URL
      : process.env.NEXT_PUBLIC_PLAYER_TV_URL;
  if (!tpl) return null;
  return tpl
    .replace("{id}", String(id))
    .replace("{season}", String(season))
    .replace("{episode}", String(episode));
}
