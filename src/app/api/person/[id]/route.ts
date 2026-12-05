import { NextResponse } from "next/server";
import { normalize, tmdb, type Raw } from "@/lib/tmdb";
import { hasBasics } from "@/lib/usable";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const c = await tmdb<{ cast?: (Raw & { popularity?: number })[] }>(`/person/${id}/combined_credits`);
    const seen = new Set<string>();
    const credits = (c.cast ?? [])
      .filter((r) => (r.media_type === "movie" || r.media_type === "tv") && r.poster_path)
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .map((r) => normalize(r))
      .filter((m) => {
        const k = `${m.media_type}-${m.id}`;
        if (seen.has(k) || m.genre_ids.includes(10767) || m.genre_ids.includes(10763)) return false;
        seen.add(k);
        return true;
      })
      .filter(hasBasics)
      .slice(0, 40);
    return NextResponse.json({ credits });
  } catch {
    return NextResponse.json({ credits: [] }, { status: 500 });
  }
}