const BASE = process.env.NEXT_PUBLIC_TMDB_IMAGE_BASE ?? "https://image.tmdb.org/t/p";

export function img(path: string | null | undefined, size = "w500") {
  if (!path) return null;
    if (path.startsWith("http")) return path;
  if (path.startsWith("mock:")) {
    const wide = size === "original" || size === "w1280";
    return `https://picsum.photos/seed/${path.slice(5)}/${wide ? "1280/720" : "342/513"}`;
  }
  return `${BASE}/${size}${path}`;
}
