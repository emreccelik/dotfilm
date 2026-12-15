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

// Backdrop'larda "tümü" için geniş dil listesi (yazısız olanlar dahil)
const LANGS = "tr,en,null,de,fr,es,it,pt,ru,ja,ko,zh,ar,hi,pl,nl,sv,da,no,fi,cs,hu,el,he,th,id,vi,uk,ro,bg,fa";

const prep = (list: RawImg[] = [], order: (string | null)[], limit = 40) => {
  const rank = (l: string | null) => {
    const i = order.indexOf(l);
    return i === -1 ? 99 : i;
  };
  return [...list]
    .sort((a, b) => rank(a.iso_639_1) - rank(b.iso_639_1) || b.vote_average - a.vote_average || b.width - a.width)
        .slice(0, limit)
    .map((i) => ({ path: i.file_path, w: i.width, h: i.height, lang: i.iso_639_1 }));
};

export async function GET(_req: Request, { params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  if (type !== "movie" && type !== "tv") return NextResponse.json({ error: "bad type" }, { status: 400 });
    try {
    const d = await tmdb<RawImages>(`/${type}/${id}/images`, { include_image_language: LANGS });
    const posters = (d.posters ?? []).filter((p) => p.iso_639_1 === "tr" || p.iso_639_1 === "en");
    return NextResponse.json({
      posters: prep(posters, ["tr", "en"]),
      backdrops: prep(d.backdrops, [null, "tr", "en"], 80), // tüm diller, önce yazısız olanlar
    });
  } catch {
    return NextResponse.json({ posters: [], backdrops: [] }, { status: 500 });
  }
}