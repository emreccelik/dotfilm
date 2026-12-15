import { NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";

interface RawImg {
  file_path: string;
  width: number;
  height: number;
  iso_639_1: string | null;
  vote_average: number;
}
interface RawImages {
  posters?: RawImg[];
  backdrops?: RawImg[];
}

const prep = (list: RawImg[] = [], order: (string | null)[]) => {
  const rank = (l: string | null) => {
    const i = order.indexOf(l);
    return i === -1 ? 99 : i;
  };
  return [...list]
    .sort((a, b) => rank(a.iso_639_1) - rank(b.iso_639_1) || b.vote_average - a.vote_average || b.width - a.width)
    .slice(0, 40)
    .map((i) => ({ path: i.file_path, w: i.width, h: i.height, lang: i.iso_639_1 }));
};

export async function GET(_req: Request, { params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  if (type !== "movie" && type !== "tv") return NextResponse.json({ error: "bad type" }, { status: 400 });
  try {
    const d = await tmdb<RawImages>(`/${type}/${id}/images`, { include_image_language: "tr,en,null" });
    return NextResponse.json({
      posters: prep(d.posters, ["tr", null, "en"]),
      backdrops: prep(d.backdrops, [null, "tr", "en"]), // önce yazısız backdrop'lar
    });
  } catch {
    return NextResponse.json({ posters: [], backdrops: [] }, { status: 500 });
  }
}