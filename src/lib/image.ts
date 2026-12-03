const BASE = process.env.NEXT_PUBLIC_TMDB_IMAGE_BASE ?? "https://image.tmdb.org/t/p";

export function img(path: string | null | undefined, size = "w500") {
  return path ? `${BASE}/${size}${path}` : null;
}
