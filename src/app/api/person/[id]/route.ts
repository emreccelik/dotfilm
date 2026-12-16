import { NextResponse, type NextRequest } from "next/server";
import { normalize, tmdb, type Raw } from "@/lib/tmdb";
import { hasBasics } from "@/lib/usable";

type Credit = Raw & { popularity?: number; job?: string };

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const director = req.nextUrl.searchParams.get("dept") === "Directing";
  try {
    const c = await tmdb<{ cast?: Credit[]; crew?: Credit[] }>(`/person/${id}/combined_credits`);
    const source = director ? (c.crew ?? []).filter((r) => r.job === "Director") : (c.cast ?? []);
    const seen = new Set<string>();
    const credits = source
      .filter((r) => r.media_type === "movie" || r.media_type === "tv")
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .map((r) => normalize(r))
      .filter(hasBasics)
      .filter((m) => {
        const k = `${m.media_type}-${m.id}`;
        if (seen.has(k) || m.genre_ids.includes(10767) || m.genre_ids.includes(10763)) return false;
        seen.add(k);
        return true;
      })
      .slice(0, 40);
    return NextResponse.json({ credits });
  } catch {
    return NextResponse.json({ credits: [] }, { status: 500 });
  }
}