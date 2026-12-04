import type { LibraryItem, Media } from "@/types/media";

export const epCode = (season: number, episode: number) =>
  `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`;

export const toMedia = (i: LibraryItem): Media => ({
  id: i.tmdb_id,
  media_type: i.media_type,
  title: i.title,
  poster_path: i.poster_path,
  backdrop_path: i.backdrop_path ?? null,
  overview: "",
  vote_average: 0,
  year: "",
  genre_ids: [],
});

export const isFinished = (i: LibraryItem) => !!i.duration && (i.progress ?? 0) / i.duration > 0.95;
