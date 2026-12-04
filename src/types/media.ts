export type MediaType = "movie" | "tv";
export type ListType = "watchlist" | "favorite" | "watched" | "history";

export interface Media {
  id: number;
  media_type: MediaType;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  year: string;
  genre_ids: number[];
  genres?: { id: number; name: string }[];
  runtime?: string;
}

export interface Person {
  id: number;
  media_type: "person";
  name: string;
  profile_path: string | null;
  known_for_department: string;
}

export interface LibraryItem {
  tmdb_id: number;
  media_type: MediaType;
  list_type: ListType;
  title: string;
  poster_path: string | null;
  created_at: string;
  backdrop_path?: string | null;
  season?: number | null;
  episode?: number | null;
  episode_title?: string | null;
  progress?: number | null; // saniye
  duration?: number | null; // saniye
}

export interface PlayOpts {
  season?: number;
  episode?: number;
  episodeTitle?: string;
}

export interface PlayerState {
  media: Media;
  season?: number;
  episode?: number;
  episodeTitle?: string;
  start: number;
}
