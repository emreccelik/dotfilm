"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, ChevronLeft, ChevronRight, Info, Play, Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLibrary } from "@/components/library-provider";
import { useMedia } from "@/components/media-provider";
import { genreNames } from "@/lib/genres";
import { img } from "@/lib/image";
import { cn } from "@/lib/utils";
import type { Media } from "@/types/media";
import CircleButton from "@/components/circle-button";
import { useArt, useArtwork } from "@/components/artwork-provider";

export default function Hero({ items }: { items: Media[] }) {
  const [i, setI] = useState(0);
  const { openInfo, openPlayer } = useMedia();
  const lib = useLibrary();
  const m = items[i];
  const art = useArt(m);
  const { loading: artLoading } = useArtwork();
  const busy = lib.loading || artLoading;
  if (!m) return null;

  const go = (d: number) => setI((i + d + items.length) % items.length);
  const saved = lib.has("watchlist", m);
  const circle = "size-11 rounded-full border-white/40 bg-black/40 text-white backdrop-blur hover:bg-white/15 hover:text-white dark:bg-black/40 dark:hover:bg-white/15";

  return (
    <section className="relative h-dvh min-h-120 w-full overflow-hidden bg-black">
      <AnimatePresence>
        <motion.div
          key={m.id}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
        >
          <Image src={img(art.backdrop, "original")!} alt={m.title} fill priority unoptimized sizes="100vw" className="object-cover" />
        </motion.div>
      </AnimatePresence>

      {/* vignette: her kenardan gölge */}
      <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/80 to-transparent" />
      <div className="absolute inset-y-0 right-0 w-24 bg-linear-to-l from-black/50 to-transparent" />

      <motion.div
        key={`info-${m.id}`}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="absolute bottom-28 left-4 right-4 max-w-2xl space-y-3 md:bottom-20 md:left-12"
      >
        <h1 className="line-clamp-2 pb-2 text-4xl font-extrabold leading-tight tracking-tight text-white drop-shadow-2xl md:pb-3 md:text-6xl lg:text-7xl">
          {m.title}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300 md:text-sm">
          <span className="flex items-center gap-1">
            <Star className="size-4 fill-white text-white" />
            {m.vote_average.toFixed(1)}
          </span>
          <span>{m.year}</span>
          <span>{genreNames(m.genre_ids).join(", ")}</span>
        </div>
        <p className="line-clamp-3 max-w-xl text-sm text-neutral-300 md:text-base">{m.overview}</p>
        <div className="flex items-center gap-3 pt-1">
          <Button onClick={() => openPlayer(m)} className="h-11 rounded-full bg-white px-7 text-black hover:bg-white/80">
            <Play className="fill-current" /> Play
          </Button>
          <CircleButton label="İzleme listesine ekle" active={saved} onClick={() => lib.toggle("watchlist", m)} className="size-11">
  <Bookmark className={cn("size-5", saved && "fill-white")} />
</CircleButton>
<CircleButton label="Detaylar" onClick={() => openInfo(m)} className="size-11">
  <Info className="size-5" />
</CircleButton>
        </div>
      </motion.div>

      <div className="absolute bottom-10 right-4 flex items-center gap-3 md:bottom-20 md:right-12">
        <div className="hidden items-center gap-1.5 sm:flex">
          {items.map((it, idx) => (
            <span key={it.id} className={cn("h-1 rounded-full bg-white transition-all duration-300", idx === i ? "w-6" : "w-2 opacity-40")} />
          ))}
        </div>
        <Button size="icon" variant="outline" aria-label="Önceki" onClick={() => go(-1)} className={circle}>
          <ChevronLeft className="size-5" />
        </Button>
        <Button size="icon" variant="outline" aria-label="Sonraki" onClick={() => go(1)} className={circle}>
          <ChevronRight className="size-5" />
        </Button>
      </div>
            <AnimatePresence>
        {busy && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-black"
          >
            <span className="text-2xl font-bold tracking-tight">
              <span className="text-white">dot</span>
              <span className="text-neutral-400">film</span>
            </span>
            <Loader2 className="size-7 animate-spin text-white/70" />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
