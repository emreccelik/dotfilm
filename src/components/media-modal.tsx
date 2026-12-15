"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bookmark, Eye, Heart, Play, Star, X, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import EpisodeList from "@/components/episode-list";
import { useLibrary } from "@/components/library-provider";
import { img } from "@/lib/image";
import { cn } from "@/lib/utils";
import type { ListType, Media, PlayOpts } from "@/types/media";
import { MOVIE_GENRES, TV_GENRES } from "@/lib/genres";
import CircleButton from "@/components/circle-button";
import { useArt } from "@/components/artwork-provider";

interface Props {
  media: Media | null;
  onClose: () => void;
  onPlay: (m: Media, opts?: PlayOpts) => void;
  onEditArt: (m: Media) => void;
}

export default function MediaModal({ media, onClose, onPlay, onEditArt }: Props) {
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
  const art = useArt(m ?? undefined);
  const tv = m?.media_type === "tv";
  const on = (list: ListType) => (m ? lib.has(list, m) : false);
  const genres = m
    ? (m.genres ??
      m.genre_ids
        .map((id) => ({ id, name: MOVIE_GENRES[id] ?? TV_GENRES[id] }))
        .filter((g) => g.name))
    : [];

    return (
    <Dialog open={!!media} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        showCloseButton={!tv}
        onClick={
          tv
            ? (e) => {
                if (e.target === e.currentTarget) onClose();
              }
            : undefined
        }
        className={cn(
          "gap-0 border-white/10 bg-neutral-950",
          tv
            ? "custom-scrollbar top-0 left-0 block h-dvh w-screen max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-none border-0 bg-transparent p-2 ring-0 sm:max-w-none sm:p-4"
            : "flex h-fit max-h-dvh flex-col overflow-hidden rounded-2xl p-0 sm:max-w-3xl lg:max-w-4xl 2xl:max-w-5xl",
        )}
      >
        {m && (
          <>
            <DialogDescription className="sr-only">
              {m.title} detayları
            </DialogDescription>

            <div
              className={
                tv
                  ? "relative mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 md:my-4 lg:max-w-4xl 2xl:max-w-5xl"
                  : "contents"
              }
            >
              {tv && (
                <button
                  type="button"
                  aria-label="Kapat"
                  onClick={onClose}
                  className="absolute right-4 top-4 z-20 flex size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80"
                >
                  <X className="size-4" />
                </button>
              )}

              <div className="relative aspect-video w-full shrink-0 bg-neutral-900 md:aspect-2/1">
                {art.backdrop && (
                <Image src={img(art.backdrop, "original")!} alt="" fill unoptimized className="object-cover" />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-neutral-950 from-5% via-neutral-950/70 via-30% to-transparent to-75%" />
<div className="absolute inset-0 bg-linear-to-r from-neutral-950/60 to-transparent" />
<div className="absolute inset-x-0 -bottom-px h-2 bg-neutral-950" />
                <div className="absolute inset-x-4 bottom-3 space-y-1 md:inset-x-10 md:bottom-6">
                  <DialogTitle className="text-2xl font-bold text-white drop-shadow-lg md:text-4xl lg:text-5xl">
                    {m.title}
                  </DialogTitle>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300 drop-shadow md:text-base">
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

              <div
                className={cn(
                  "relative z-10 flex flex-col gap-4 p-4 md:gap-5 md:p-10 md:pt-4",
                  !tv && "min-h-0 flex-none overflow-y-auto md:pb-6",
                )}
              >
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => onPlay(m)}
                    className="h-10 rounded-full bg-white px-6 text-black hover:bg-white/80 md:h-12 md:px-8"
                  >
                    <Play className="fill-current" />{" "}
                    {lib.getHistory(m) ? "Devam Et" : "Oynat"}
                  </Button>
                  <CircleButton
                    label="İzleme listesi"
                    active={on("watchlist")}
                    onClick={() => lib.toggle("watchlist", m)}
                    className="md:size-12"
                  >
                    <Bookmark className={cn("size-4 md:size-5", on("watchlist") && "fill-current")} />
                  </CircleButton>
                  <CircleButton
                    label="Favori"
                    active={on("favorite")}
                    onClick={() => lib.toggle("favorite", m)}
                    className="md:size-12"
                  >
                    <Heart className={cn("size-4 md:size-5", on("favorite") && "fill-current")} />
                  </CircleButton>
                  <CircleButton
                    label="İzledim"
                    active={on("watched")}
                    onClick={() => lib.toggle("watched", m)}
                    className="md:size-12"
                  >
                    <Eye className={cn("size-4 md:size-5", on("watched") && "stroke-3")} />
                  </CircleButton>

                    <CircleButton
                    label="Görselleri düzenle"
                    onClick={() => lib.requireAuth() && onEditArt(m)}
                    className="md:size-12"
                  >
                    <Pencil className="size-4 md:size-5" />
                  </CircleButton>
                </div>

                {genres.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {genres.map((g) => (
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
                ) : !detail ? (
                  <div className="h-8" />
                ) : null}

                <p className="text-sm leading-relaxed text-neutral-400 md:text-lg">
                  {m.overview || "Bu yapım için henüz bir özet yok."}
                </p>

                {tv && (
                  <EpisodeList
                    key={m.id}
                    tvId={m.id}
                    onPlay={(season, episode, episodeTitle) =>
                      onPlay(m, { season, episode, episodeTitle })
                    }
                  />
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}