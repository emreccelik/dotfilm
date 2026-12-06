import GenreRow from "@/components/genre-row";
import MediaRow from "@/components/media-row";
import { list } from "@/lib/tmdb";
import { onlyUsable } from "@/lib/usable";
import type { Media } from "@/types/media";

export const dynamic = "force-dynamic";

const safe = (p: Promise<Media[]>) => p.then(onlyUsable).catch(() => [] as Media[]);

export default async function FilmlerPage() {
  const [trend, popular, fresh] = await Promise.all([
    safe(list("/trending/movie/week", {}, "movie")),
    safe(list("/movie/popular", {}, "movie")),
    safe(list("/movie/now_playing", { region: "TR" }, "movie")),
  ]);

  return (
    <div className="space-y-8 pb-10 pt-24 md:space-y-10 md:pt-28">
      <MediaRow title="Trend Filmler" items={trend} href="/kesfet?type=movie&sort=popularity.desc" />
      <MediaRow title="Popüler Filmler" items={popular} href="/kesfet?type=movie&sort=popularity.desc" />
      <MediaRow title="Yeni Çıkan Filmler" items={fresh} href="/kesfet?type=movie&sort=date.desc" />
      <GenreRow type="movie" />
    </div>
  );
}