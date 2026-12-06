import { NextResponse, type NextRequest } from "next/server";
import { MOVIE_GENRES, TV_GENRES } from "@/lib/genres";
import { list } from "@/lib/tmdb";
import { hasBasics } from "@/lib/usable";

export const maxDuration = 30;

const MIN = 12; // bir kategorinin menüde görünmesi için gereken en az yapım sayısı

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type") === "tv" ? "tv" : "movie";
  const genres = type === "tv" ? TV_GENRES : MOVIE_GENRES;
  const dateField = type === "tv" ? "first_air_date" : "primary_release_date";
  const today = new Date().toISOString().slice(0, 10);
  const entries = Object.entries(genres);
  const valid: { id: string; name: string }[] = [];

  // TMDB'yi yormamak için 3'erli gruplar halinde kontrol eder
  for (let i = 0; i < entries.length; i += 3) {
    const res = await Promise.all(
            entries.slice(i, i + 3).map(async ([id, name]) => {
        const pages = await Promise.all(
          [1, 2].map((page) =>
            list(
              `/discover/${type}`,
              { with_genres: id, sort_by: "vote_average.desc", "vote_count.gte": 300, [`${dateField}.lte`]: today, page },
              type,
            ).catch(() => []),
          ),
        );
        const count = pages.flat().filter(hasBasics).length;
        return count >= MIN ? { id, name } : null;
      }),
    );
    for (const r of res) if (r) valid.push(r);
  }

  return NextResponse.json(
    { genres: valid },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}