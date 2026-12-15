import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// Sadece TMDB dosya adı biçimine izin verir (örn. /abc123.jpg)
const PATH = /^\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/;
const clean = (v: unknown) => (typeof v === "string" && PATH.test(v) ? v : null);

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json([]);
  const { data, error } = await supabase
    .from("user_artwork")
    .select("tmdb_id, media_type, poster_path, backdrop_path")
    .eq("user_id", userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function PUT(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Giriş yapılmamış" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!["movie", "tv"].includes(b.media_type) || !Number.isInteger(b.tmdb_id)) {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }
  const poster = clean(b.poster_path);
  const backdrop = clean(b.backdrop_path);

  // İkisi de varsayılana dönüyorsa satırı sil
  if (!poster && !backdrop) {
    const { error } = await supabase
      .from("user_artwork")
      .delete()
      .eq("user_id", userId)
      .eq("tmdb_id", b.tmdb_id)
      .eq("media_type", b.media_type);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  const { error } = await supabase.from("user_artwork").upsert(
    { user_id: userId, tmdb_id: b.tmdb_id, media_type: b.media_type, poster_path: poster, backdrop_path: backdrop, updated_at: new Date().toISOString() },
    { onConflict: "user_id,tmdb_id,media_type" },
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}