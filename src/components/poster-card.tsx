"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Film } from "lucide-react";
import { useMedia } from "@/components/media-provider";
import { img } from "@/lib/image";
import { cn } from "@/lib/utils";
import type { Media } from "@/types/media";
import { useArt } from "@/components/artwork-provider";

export default function PosterCard({ media, className, children }: { media: Media; className?: string; children?: ReactNode }) {
  const { openInfo } = useMedia();
    const art = useArt(media);
  const poster = img(art.poster, "w500");

  return (
    <div className={cn("group relative", className)}>
      <button type="button" onClick={() => openInfo(media)} className="block w-full text-left">
        <div className="relative aspect-2/3 w-full overflow-hidden rounded-lg bg-neutral-900 ring-1 ring-white/10 transition duration-300 group-hover:scale-105 group-hover:ring-white/40">
          {poster ? (
            <Image src={poster} alt={media.title} fill sizes="(min-width: 768px) 11rem, 9rem" className="object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center text-neutral-600">
              <Film className="size-8" />
            </div>
          )}
        </div>
        <p className="mt-2 truncate text-xs text-neutral-300">{media.title}</p>
      </button>
      {children}
    </div>
  );
}
