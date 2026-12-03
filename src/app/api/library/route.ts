import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const LISTS = ["watchlist", "favorite", "watched", "history"];
const TYPES = ["movie", "tv"];

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json([]);
  const { data, error } = await supabase
    .from("library_items")
    .select("tmdb_id, media_type, list_type, title, poster_path, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const b = await req.json();
  if (!LISTS.includes(b.list_type) || !TYPES.includes(b.media_type) || !b.tmdb_id) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const { error } = await supabase.from("library_items").upsert(
    {
      user_id: userId,
      tmdb_id: b.tmdb_id,
      media_type: b.media_type,
      list_type: b.list_type,
      title: b.title,
      poster_path: b.poster_path,
      created_at: new Date().toISOString(),
    },
    { onConflict: "user_id,tmdb_id,media_type,list_type" },
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const sp = new URL(req.url).searchParams;
  const { error } = await supabase
    .from("library_items")
    .delete()
    .eq("user_id", userId)
    .eq("list_type", sp.get("list_type") ?? "")
    .eq("tmdb_id", Number(sp.get("tmdb_id")))
    .eq("media_type", sp.get("media_type") ?? "");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
