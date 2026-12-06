"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import MediaRow from "@/components/media-row";
import { cn } from "@/lib/utils";
import type { Media } from "@/types/media";

interface G {
  id: string;
  name: string;
}

export default function GenreRow({ type }: { type: "movie" | "tv" }) {
  const [genres, setGenres] = useState<G[] | null>(null);
  const [genre, setGenre] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetch(`/api/genre-list?type=${type}`)
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        const g: G[] = d.genres ?? [];
        setGenres(g);
        setGenre(g[0]?.id ?? null);
      })
      .catch(() => alive && setGenres([]));
    return () => {
      alive = false;
    };
  }, [type]);

  useEffect(() => {
    if (!genre) return;
    let alive = true;
    setLoading(true);
    fetch(`/api/discover?type=${type}&genre=${genre}&sort=vote_average.desc`)
      .then((r) => r.json())
      .then((d) => alive && setItems(d.results ?? []))
      .catch(() => alive && setItems([]))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [type, genre]);

  if (genres && genres.length === 0) return null;

  const current = genres?.find((g) => g.id === genre);

  const title = (
    <span className="flex items-center gap-2">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger className="flex items-center gap-1.5 rounded-md outline-none transition-colors hover:text-neutral-300">
          {current?.name ?? "Kategori"}
          <ChevronDown className={cn("size-5 transition-transform duration-300", open && "rotate-180")} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="custom-scrollbar max-h-72 w-56 overflow-y-auto border-white/10 bg-neutral-950 text-white">
          {(genres ?? []).map((g) => (
            <DropdownMenuItem
              key={g.id}
              onClick={() => setGenre(g.id)}
              className={cn("py-2 focus:bg-white/10 focus:text-white", g.id === genre && "bg-white/10")}
            >
              {g.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {type === "movie" ? "Filmleri" : "Dizileri"}
    </span>
  );

  return (
    <MediaRow
      title={title}
      items={items}
      loading={loading || !genres}
      keepEmpty
      href={genre ? `/kesfet?type=${type}&genre=${genre}&sort=vote_average.desc` : undefined}
    />
  );
}