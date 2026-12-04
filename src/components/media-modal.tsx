"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bookmark, Eye, Heart, Play, Star } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import EpisodeList from "@/components/episode-list";
import { useLibrary } from "@/components/library-provider";
import { img } from "@/lib/image";
import { cn } from "@/lib/utils";
import type { ListType, Media, PlayOpts } from "@/types/media";

interface Props {
  media: Media | null;
  onClose: () => void;
  onPlay: (m: Media, opts?: PlayOpts) => void;
}

function Circle({ active, label, onClick, children }: { active: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Button
      type="button"
      size="icon"
      variant="outline"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "size-10 rounded-full border-white/30 bg-black/40 text-white hover:bg-white/10 hover:text-white dark:bg-black/40 dark:hover:bg-white/10",
active && "border-white bg-white/20 text-white hover:bg-white/30 hover:text-white dark:bg-white/20 dark:hover:bg-white/30",
      )}
    >
      {children}
    </Button>
  );
}

export default function MediaModal({ media, onClose, onPlay }: Props) {
  const router = useRouter();
  const lib = useLibrary();
  const [detail, setDetail] = useState<Media | null>(null);

  useEffect(() => {
    setDetail(null);
    if (!media) return;
    let alive = true;
    fetch(`/api/media/${media.media_type}/${media.id}`)
      .then((r) => r.json())
      .then((d) => alive && !d.error && setDetail(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [media]);

  const m = detail ?? media;
  const on = (list: ListType) => (m ? lib.has(list, m) : false);

  return (
    <Dialog open={!!media} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex h-fit max-h-dvh flex-col gap-0 overflow-hidden border-white/10 bg-neutral-950 p-0 sm:max-w-3xl">
        {m && (
          <>
            <DialogDescription className="sr-only">{m.title} detayları</DialogDescription>

            <div className={cn("relative w-full shrink-0 bg-neutral-900", m.media_type === "tv" ? "aspect-video md:aspect-21/9" : "aspect-video")}>
              {m.backdrop_path && (
                <Image src={img(m.backdrop_path, "w1280")!} alt="" fill sizes="(min-width: 768px) 48rem, 100vw" className="object-cover" />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
              <div className="absolute inset-0 bg-linear-to-r from-neutral-950/60 to-transparent" />
              <div className="absolute inset-x-4 bottom-3 space-y-1 md:inset-x-8 md:bottom-5">
                <DialogTitle className="text-2xl font-bold text-white drop-shadow-lg md:text-4xl">{m.title}</DialogTitle>
                <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300 drop-shadow md:text-sm">
                  {m.vote_average > 0 && (
                    <span className="flex items-center gap-1">
                      <Star className="size-4 fill-white text-white" />
                      {m.vote_average.toFixed(1)}
                    </span>
                  )}
                  {m.year && <span>{m.year}</span>}
                  {m.runtime && <span>{m.runtime}</span>}
                </div>
              </div>
            </div>

            <div className={cn("flex min-h-0 flex-col gap-4 overflow-y-auto p-4 md:gap-5 md:p-8 md:pt-4", m.media_type === "tv" ? "flex-1" : "flex-none md:pb-6")}>
              <div className="flex items-center gap-2">
                <Button onClick={() => onPlay(m)} className="h-10 rounded-full bg-white px-6 text-black hover:bg-white/80">
                  <Play className="fill-current" /> {lib.getHistory(m) ? "Devam Et" : "Oynat"}
                </Button>
                <Circle label="İzleme listesi" active={on("watchlist")} onClick={() => lib.toggle("watchlist", m)}>
                  <Bookmark className={cn("size-4", on("watchlist") && "fill-current")} />
                </Circle>
                <Circle label="Favori" active={on("favorite")} onClick={() => lib.toggle("favorite", m)}>
                  <Heart className={cn("size-4", on("favorite") && "fill-current")} />
                </Circle>
                <Circle label="İzledim" active={on("watched")} onClick={() => lib.toggle("watched", m)}>
                  <Eye className={cn("size-4", on("watched") && "stroke-3")} />
                </Circle>
              </div>

              {!!m.genres?.length && (
                <div className="flex flex-wrap gap-2">
                  {m.genres.map((g) => (
                    <Button
                      key={g.id}
                      size="sm"
                      variant="outline"
                      className="rounded-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
                      onClick={() => {
                        onClose();
                        router.push(`/kesfet?type=${m.media_type}&genre=${g.id}`);
                      }}
                    >
                      {g.name}
                    </Button>
                  ))}
                </div>
              )}

              <p className="text-sm leading-relaxed text-neutral-400 md:text-base">
                {m.overview || "Bu yapım için henüz bir özet yok."}
              </p>

              {m.media_type === "tv" && (
                <EpisodeList
                  key={m.id}
                  tvId={m.id}
                  onPlay={(season, episode, episodeTitle) => onPlay(m, { season, episode, episodeTitle })}
                />
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
