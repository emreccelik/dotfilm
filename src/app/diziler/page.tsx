import GenreRow from "@/components/genre-row";
import MediaRow from "@/components/media-row";
import { list } from "@/lib/tmdb";
import { onlyUsable } from "@/lib/usable";
import type { Media } from "@/types/media";

export const dynamic = "force-dynamic";

const safe = (p: Promise<Media[]>) => p.then(onlyUsable).catch(() => [] as Media[]);
const day = (ago: number) => new Date(Date.now() - ago * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export default async function DizilerPage() {
  const [trend, popular, airing] = await Promise.all([
    safe(list("/trending/tv/week", {}, "tv")),
    safe(list("/tv/popular", {}, "tv")),
    // Son 7 günde yeni bölümü yayınlanan diziler
    safe(
      list(
        "/discover/tv",
        { "air_date.gte": day(7), "air_date.lte": day(0), sort_by: "popularity.desc", "vote_count.gte": 20 },
        "tv",
      ),
    ),
  ]);

  return (
    <div className="space-y-8 pb-10 pt-24 md:space-y-10 md:pt-28">
      <MediaRow title="Trend Diziler" items={trend} />
      <MediaRow title="Popüler Diziler" items={popular} />
      <MediaRow title="Yeni Yayınlananlar" items={airing} />
      <GenreRow type="tv" />
    </div>
  );
}