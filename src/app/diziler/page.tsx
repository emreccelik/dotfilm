import GenreRow from "@/components/genre-row";
import MediaRow from "@/components/media-row";
import { list } from "@/lib/tmdb";
import { onlyUsable } from "@/lib/usable";
import type { Media } from "@/types/media";
import { listUsable } from "@/lib/usable";

export const dynamic = "force-dynamic";

const safe = (p: Promise<Media[]>) => p.then(onlyUsable).catch(() => [] as Media[]);
const day = (ago: number) => new Date(Date.now() - ago * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// Son 30 günde yeni bölümü yayınlanan diziler (3 sayfa tarar, konusu eksik olanları eler)
async function airingNow() {
  const pages = await Promise.all(
    [1, 2, 3].map((page) =>
      list("/discover/tv", { "air_date.gte": day(30), "air_date.lte": day(0), sort_by: "popularity.desc", page }, "tv").catch(
        () => [] as Media[],
      ),
    ),
  );
  const unique = Array.from(new Map(pages.flat().map((m) => [m.id, m] as const)).values());
  return (await onlyUsable(unique)).slice(0, 20);
}

export default async function DizilerPage() {
  const [trend, popular, airing] = await Promise.all([
    listUsable("/trending/tv/week", {}, "tv").catch(() => [] as Media[]),
    listUsable("/tv/popular", {}, "tv").catch(() => [] as Media[]),
    airingNow().catch(() => [] as Media[]),
  ]);

  return (
    <div className="space-y-8 pb-10 pt-24 md:space-y-10 md:pt-28">
      <MediaRow title="Trend Diziler" items={trend} href="/kesfet?type=tv&sort=date.desc" />
      <MediaRow title="Popüler Diziler" items={popular} href="/kesfet?type=tv&sort=popularity.desc" />
      <MediaRow title="Yeni Yayınlananlar" items={airing} href="/kesfet?type=tv&sort=airing.desc" />
      <GenreRow type="tv" />
    </div>
  );
}