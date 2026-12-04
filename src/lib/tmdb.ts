import type { Media, MediaType } from "@/types/media";
import { mockResponse } from "@/lib/mock-data";
import { OVERRIDES } from "@/lib/overrides";

const BASE = process.env.TMDB_BASE_URL ?? "https://api.themoviedb.org/3";

export interface Raw {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  media_type?: string;
}

type Params = Record<string, string | number | undefined>;

export async function tmdb<T>(path: string, params: Params = {}): Promise<T> {
  if (!process.env.TMDB_API_TOKEN?.startsWith("eyJ")) return mockResponse(path, params) as T;
  const url = new URL(BASE + path);
  url.searchParams.set("language", "tr-TR");
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`, accept: "application/json" },
    next: { revalidate: 1800 },
  });
  if (!res.ok) throw new Error(`TMDB ${res.status}: ${path}`);
  return res.json();
}

function fmtRuntime(min?: number) {
  if (!min) return undefined;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}s ${m}dk` : `${m}dk`;
}

export function normalize(r: Raw, type?: MediaType): Media {
  const t: MediaType = type ?? (r.media_type === "tv" ? "tv" : "movie");
  const date = r.release_date || r.first_air_date || "";
  const o = OVERRIDES[`${t}:${r.id}`];
  return {
    id: r.id,
    media_type: t,
    title: r.title ?? r.name ?? "İsimsiz",
    overview: r.overview ?? "",
    poster_path: o?.poster ?? r.poster_path ?? null,
    backdrop_path: o?.backdrop ?? r.backdrop_path ?? null,
    vote_average: r.vote_average ?? 0,
    year: date.slice(0, 4),
    genre_ids: r.genre_ids ?? r.genres?.map((g) => g.id) ?? [],
    genres: r.genres,
    runtime:
      t === "movie"
        ? fmtRuntime(r.runtime)
        : r.number_of_seasons
          ? `${r.number_of_seasons} Sezon`
          : fmtRuntime(r.episode_run_time?.[0]),
  };
}

export async function list(path: string, params: Params = {}, type?: MediaType) {
  const d = await tmdb<{ results: Raw[] }>(path, params);
  return d.results.map((r) => normalize(r, type));
}
