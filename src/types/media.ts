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
}
