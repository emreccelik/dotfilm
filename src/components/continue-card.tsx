"use client";

import Image from "next/image";
import { Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMedia } from "@/components/media-provider";
import { img } from "@/lib/image";
import { epCode, toMedia } from "@/lib/library-utils";
import { cn } from "@/lib/utils";
import type { LibraryItem } from "@/types/media";
import { useArt } from "@/components/artwork-provider";

export default function ContinueCard({ item, onRemove, className }: { item: LibraryItem; onRemove?: () => void; className?: string }) {
  const { openPlayer } = useMedia();
  const art = useArt({ id: item.tmdb_id, media_type: item.media_type, poster_path: item.poster_path, backdrop_path: item.backdrop_path ?? null });
  const src = img(art.backdrop, "w780") ?? img(art.poster, "w342");
  const pct = item.duration && item.progress ? Math.min(100, Math.round((item.progress / item.duration) * 100)) : 0;
  const sub =
    item.media_type === "tv" && item.season
      ? `${epCode(item.season, item.episode ?? 1)}${item.episode_title ? ` · ${item.episode_title}` : ""}`
      : null;

  return (
    <div className={cn("group relative", className)}>
      <button type="button" onClick={() => openPlayer(toMedia(item))} className="block w-full text-left">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-neutral-900 ring-1 ring-white/10 transition duration-300 group-hover:ring-white/40">
          {src && <Image src={src} alt={item.title} fill sizes="(min-width: 768px) 20rem, 16rem" className="object-cover" />}
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
            <span className="flex size-12 items-center justify-center rounded-full bg-white/90 text-black">
              <Play className="size-5 fill-current" />
            </span>
          </div>
          {pct > 0 && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
              <div className="h-full bg-white" style={{ width: `${pct}%` }} />
            </div>
          )}
        </div>
        <p className="mt-2 truncate text-sm font-medium text-white">{item.title}</p>
        {sub && <p className="truncate text-xs text-neutral-400">{sub}</p>}
      </button>
      {onRemove && (
        <Button
          size="icon"
          variant="outline"
          aria-label="Geçmişten kaldır"
          onClick={onRemove}
          className="absolute right-2 top-2 size-8 rounded-full border-white/30 bg-black/60 text-white backdrop-blur hover:bg-white hover:text-black"
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
}
