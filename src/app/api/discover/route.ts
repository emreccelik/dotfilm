import { NextResponse, type NextRequest } from "next/server";
import { normalize, tmdb, type Raw } from "@/lib/tmdb";
import type { MediaType } from "@/types/media";
import { onlyUsable } from "@/lib/usable";

interface RawPerson {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  popularity?: number;
}
interface Page<T> {
  results: T[];
  total_pages: number;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const type = sp.get("type") ?? "movie";
  const page = sp.get("page") ?? "1";
  const q = sp.get("q")?.trim() ?? "";

  try {
    if (type === "person" || type === "director") {
      const toPerson = (p: RawPerson) => ({
        id: p.id,
        media_type: "person",
        name: p.name,
        profile_path: p.profile_path,
        known_for_department: p.known_for_department,
      });
      const withPhoto = (p: RawPerson) => !!p.profile_path;

      // Oyuncular: TMDB'nin popüler listesi ya da arama, fotoğrafı olmayanlar elenir
      if (type === "person") {
        const d = await tmdb<Page<RawPerson>>(q ? "/search/person" : "/person/popular", { query: q, page });
        return NextResponse.json({ results: d.results.filter(withPhoto).map(toPerson), total_pages: d.total_pages });
      }

      // Yönetmen arama
      if (q) {
        const d = await tmdb<Page<RawPerson>>("/search/person", { query: q, page });
        return NextResponse.json({
          results: d.results.filter((p) => withPhoto(p) && p.known_for_department === "Directing").map(toPerson),
          total_pages: d.total_pages,
        });
      }

            // Yönetmen listesi: popüler filmlerin yönetmenleri (sayfa başına 20 film, önbellekli)
      const movies = await tmdb<Page<{ id: number }>>("/discover/movie", {
        sort_by: "popularity.desc",
        "vote_count.gte": 500,
        page,
      });
      const credits = await Promise.all(
        movies.results.map((m) =>
          tmdb<{ crew?: (RawPerson & { job?: string })[] }>(`/movie/${m.id}/credits`).catch(() => ({ crew: [] as (RawPerson & { job?: string })[] })),
        ),
      );
      const seen = new Set<number>();
      const results = credits
        .flatMap((c) => (c.crew ?? []).filter((p) => p.job === "Director"))
        .filter((p) => {
          if (!withPhoto(p) || seen.has(p.id)) return false;
          seen.add(p.id);
          return true;
        })
        .map((p) => toPerson({ ...p, known_for_department: "Directing" }));
      return NextResponse.json({ results, total_pages: Math.min(movies.total_pages, 500) });
    }

    const t: MediaType = type === "tv" ? "tv" : "movie";
    const genre = sp.get("genre") ?? undefined;
    const rating = Number(sp.get("rating") ?? 0);
    const year = sp.get("year") ?? undefined;
    const country = sp.get("country") ?? undefined;
    const sort = sp.get("sort") ?? "popularity.desc";

    // Arama varken TMDB filtrelerin hepsini desteklemez: tür + puanı biz süzeriz.
    if (q) {
      const d = await tmdb<Page<Raw>>(`/search/${t}`, {
        query: q,
        page,
        [t === "movie" ? "year" : "first_air_date_year"]: year,
      });
      const results = d.results
        .map((r) => normalize(r, t))
        .filter((m) => m.vote_average >= rating && (!genre || m.genre_ids.includes(Number(genre))));
      return NextResponse.json({ results: await onlyUsable(results), total_pages: d.total_pages });
    }

    const dateField = t === "movie" ? "primary_release_date" : "first_air_date";
    const today = new Date().toISOString().slice(0, 10);
    const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const airing = t === "tv" && sort === "airing.desc";
    const sortKey = sort === "airing.desc" ? (airing ? "popularity.desc" : "date.desc") : sort;
    const d = await tmdb<Page<Raw>>(`/discover/${t}`, {
      page,
      sort_by: sortKey.startsWith("date") ? `${dateField}.${sortKey.split(".")[1]}` : sortKey,
      with_genres: genre,
      "vote_average.gte": rating || undefined,
      "vote_count.gte": sortKey.startsWith("vote") ? 300 : 20,
      [t === "movie" ? "primary_release_year" : "first_air_date_year"]: year,
      with_origin_country: country,
      [`${dateField}.lte`]: today,
      "air_date.gte": airing ? monthAgo : undefined,
      "air_date.lte": airing ? today : undefined,
    });
    return NextResponse.json({
      results: await onlyUsable(d.results.map((r) => normalize(r, t))),
      total_pages: d.total_pages,
    });
  } catch {
    return NextResponse.json({ results: [], total_pages: 0, error: "discover failed" }, { status: 500 });
  }
}