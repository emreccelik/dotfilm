import Hero from "@/components/hero";
import MediaRow from "@/components/media-row";
import Faq from "@/components/faq";
import { list } from "@/lib/tmdb";
import type { Media } from "@/types/media";
import ContinueWatching from "@/components/continue-watching";
import { onlyUsable } from "@/lib/usable";

export const dynamic = "force-dynamic";

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const HERO_SORTS = ["popularity.desc", "vote_average.desc", "vote_count.desc"];

async function heroPool() {
  const sort = HERO_SORTS[Math.floor(Math.random() * HERO_SORTS.length)];
  const pages = await Promise.all(
    [1, 2, 3].map(() =>
      list(
        "/discover/movie",
        { "vote_average.gte": 7, "vote_count.gte": 1000, sort_by: sort, page: Math.ceil(Math.random() * 15) },
        "movie",
      ).catch(() => [] as Media[]),
    ),
  );
  return pages.flat();
}

const safe = (p: Promise<Media[]>) =>
  p.then(onlyUsable).catch((e) => {
    console.error(e);
    return [] as Media[];
  });

export default async function HomePage() {
  const since = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [pool, fresh, trendMovies, trendTv, popularTv] = await Promise.all([
    safe(heroPool()),
    safe(list("/movie/now_playing", { region: "TR" }, "movie")),
    safe(list("/trending/movie/week", {}, "movie")),
    safe(list("/trending/tv/week", {}, "tv")),
    safe(list("/tv/popular", {}, "tv")),
  ]);

  // her yenilemede rastgele 5 yüksek puanlı yeni film
  const hero = Array.from(
    new Map(
      [...shuffle(pool), ...trendMovies].filter((m) => m.backdrop_path).map((m) => [m.id, m] as const),
    ).values(),
  ).slice(0, 5);

  if (hero.length === 0) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-4 text-center text-neutral-400">
        API bağlantısı kurulamadı. .env.local içindeki TMDB_API_TOKEN değerini kontrol et.
      </div>
    );
  }

  return (
    <>
      <Hero items={hero} />
      <div className="relative -mt-8 space-y-8 pb-10 md:space-y-10">
        <ContinueWatching />
        <MediaRow title="Yeni Çıkanlar" items={fresh} href="/kesfet?type=movie&sort=date.desc" />
        <MediaRow title="Trend Filmler" items={trendMovies} href="/kesfet?type=movie&sort=popularity.desc" />
        <MediaRow title="Trend Diziler" items={trendTv} href="/kesfet?type=tv&sort=popularity.desc" />
        <MediaRow title="Popüler Seriler" items={popularTv} href="/kesfet?type=tv&sort=popularity.desc" />
        <Faq />
      </div>
    </>
  );
}
