import { NextResponse, type NextRequest } from "next/server";
import { normalize, tmdb, type Raw } from "@/lib/tmdb";
import { onlyUsable } from "@/lib/usable";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json({ results: [] });
  try {
    const pages = await Promise.all(
      [1, 2].map((page) => tmdb<{ results: Raw[] }>("/search/multi", { query: q, page })),
    );
        const results = await onlyUsable(
      pages
        .flatMap((p) => p.results)
        .filter((r) => r.media_type === "movie" || r.media_type === "tv")
        .map((r) => normalize(r)),
    );
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [], error: "search failed" }, { status: 500 });
  }
}
