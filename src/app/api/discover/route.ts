import { NextResponse, type NextRequest } from "next/server";
import { normalize, tmdb, type Raw } from "@/lib/tmdb";
import type { MediaType } from "@/types/media";
import { getCatalog } from "@/lib/catalog";

interface RawPerson {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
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
    if (type === "person") {
      const d = await tmdb<Page<RawPerson>>(q ? "/search/person" : "/person/popular", { query: q, page });
      return NextResponse.json({
        results: d.results.map((p) => ({
          id: p.id,
          media_type: "person",
          name: p.name,
          profile_path: p.profile_path,
          known_for_department: p.known_for_department,
        })),
        total_pages: d.total_pages,
      });
    }

    const t: MediaType = type === "tv" ? "tv" : "movie";
    const genre = sp.get("genre") ?? undefined;
    const rating = Number(sp.get("rating") ?? 0);
    const year = sp.get("year") ?? undefined;
    const country = sp.get("country") ?? undefined;
    const sort = sp.get("sort") ?? "popularity.desc";

        if (process.env.TMDB_LIST_ID) {
      const needle = q.toLocaleLowerCase("tr");
      let r = (await getCatalog()).filter((m) => m.media_type === t);
      if (needle) r = r.filter((m) => m.title.toLocaleLowerCase("tr").includes(needle));
      if (genre) r = r.filter((m) => m.genre_ids.includes(Number(genre)));
      if (rating) r = r.filter((m) => m.vote_average >= rating);
      if (year) r = r.filter((m) => m.year === year);
      const by = {
        "popularity.desc": (a: typeof r[number], b: typeof r[number]) => b.popularity - a.popularity,
        "vote_average.desc": (a: typeof r[number], b: typeof r[number]) => b.vote_average - a.vote_average,
        "date.desc": (a: typeof r[number], b: typeof r[number]) => b.year.localeCompare(a.year),
        "date.asc": (a: typeof r[number], b: typeof r[number]) => a.year.localeCompare(b.year),
      }[sort] ?? (() => 0);
      r = [...r].sort(by);
      const pg = Number(page);
      return NextResponse.json({ results: r.slice((pg - 1) * 20, pg * 20), total_pages: Math.max(1, Math.ceil(r.length / 20)) });
    }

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
      return NextResponse.json({ results, total_pages: d.total_pages });
    }

    const dateField = t === "movie" ? "primary_release_date" : "first_air_date";
    const today = new Date().toISOString().slice(0, 10);
    const d = await tmdb<Page<Raw>>(`/discover/${t}`, {
      page,
      sort_by: sort.startsWith("date") ? `${dateField}.${sort.split(".")[1]}` : sort,
      with_genres: genre,
      "vote_average.gte": rating || undefined,
      "vote_count.gte": sort.startsWith("vote") ? 300 : 20,
      [t === "movie" ? "primary_release_year" : "first_air_date_year"]: year,
      with_origin_country: country,
      [`${dateField}.lte`]: today,
    });
    return NextResponse.json({
      results: d.results.map((r) => normalize(r, t)), 
      total_pages: d.total_pages,
    });
  } catch {
    return NextResponse.json({ results: [], total_pages: 0, error: "discover failed" }, { status: 500 });
  }
}
