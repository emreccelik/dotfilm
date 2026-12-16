import { NextResponse } from "next/server";
import { normalize, tmdb, type Raw } from "@/lib/tmdb";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ type: string; id: string }> },
) {
  const { type, id } = await params;
  if (type !== "movie" && type !== "tv") {
    return NextResponse.json({ error: "bad type" }, { status: 400 });
  }
  try {
    const d = await tmdb<Raw>(`/${type}/${id}`);
      if (!d.overview) {
      const en = await tmdb<Raw>(`/${type}/${id}`, { language: "en-US" }).catch(() => null);
      if (en?.overview) d.overview = en.overview;
    }
    return NextResponse.json(normalize(d, type));
  } catch {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
}
