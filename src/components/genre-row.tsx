"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import MediaRow from "@/components/media-row";
import { MOVIE_GENRES, TV_GENRES } from "@/lib/genres";
import { cn } from "@/lib/utils";
import type { Media } from "@/types/media";

export default function GenreRow({ type }: { type: "movie" | "tv" }) {
  const genres = type === "movie" ? MOVIE_GENRES : TV_GENRES;
  const entries = Object.entries(genres);
  const [genre, setGenre] = useState(entries[0][0]);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  const title = (
    <span className="flex items-center gap-2">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger className="flex items-center gap-1.5 rounded-md outline-none transition-colors hover:text-neutral-300">
          {genres[Number(genre)]}
          <ChevronDown className={cn("size-5 transition-transform duration-300", open && "rotate-180")} />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="custom-scrollbar max-h-72 w-56 overflow-y-auto border-white/10 bg-neutral-950 text-white"
        >
          {entries.map(([id, name]) => (
            <DropdownMenuItem
              key={id}
              onClick={() => setGenre(id)}
              className={cn("py-2 focus:bg-white/10 focus:text-white", id === genre && "bg-white/10")}
            >
              {name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {type === "movie" ? "Filmleri" : "Dizileri"}
    </span>
  );

  return <MediaRow title={title} items={items} loading={loading} keepEmpty />;
}