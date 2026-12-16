import { NextResponse, type NextRequest } from "next/server";
import { tmdb } from "@/lib/tmdb";

interface RawShow {
  seasons?: { season_number: number; episode_count: number }[];
}
interface RawSeason {
  episodes?: {
    episode_number: number;
    name: string;
    overview: string;
    still_path: string | null;
    runtime: number | null;
  }[];
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const show = await tmdb<RawShow>(`/tv/${id}`);
    const seasons = (show.seasons ?? [])
      .filter((s) => s.season_number > 0 && s.episode_count > 0)
      .map((s) => ({ number: s.season_number, count: s.episode_count }));

    const wanted = Number(req.nextUrl.searchParams.get("season"));
    const season = seasons.some((s) => s.number === wanted) ? wanted : seasons[0]?.number;
    if (season === undefined) return NextResponse.json({ seasons, season: null, episodes: [] });

        const data = await tmdb<RawSeason>(`/tv/${id}/season/${season}`);
    let eps = data.episodes ?? [];
    if (eps.some((e) => !e.overview)) {
      const en = await tmdb<RawSeason>(`/tv/${id}/season/${season}`, { language: "en-US" }).catch(() => ({}) as RawSeason);
      const byNum = new Map((en.episodes ?? []).map((e) => [e.episode_number, e] as const));
      eps = eps.map((e) => ({ ...e, overview: e.overview || byNum.get(e.episode_number)?.overview || "" }));
    }
    const episodes = eps.map((e) => ({
      number: e.episode_number,
      name: e.name,
      overview: e.overview,
      still_path: e.still_path,
      runtime: e.runtime,
    }));
    return NextResponse.json({ seasons, season, episodes });
  } catch {
    return NextResponse.json({ seasons: [], season: null, episodes: [] }, { status: 500 });
  }
}
