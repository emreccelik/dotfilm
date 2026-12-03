"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { playerUrl } from "@/lib/player";
import type { Media } from "@/types/media";

export default function PlayerDialog({ media, onClose }: { media: Media | null; onClose: () => void }) {
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const id = media?.id;

  useEffect(() => {
    setSeason(1);
    setEpisode(1);
  }, [id]);

  const src = media ? playerUrl(media.media_type, media.id, season, episode) : null;
  const num = (v: string) => Math.max(1, Number(v) || 1);

  return (
    <Dialog open={!!media} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="h-dvh w-screen max-w-none gap-0 rounded-none border-0 bg-black p-0 sm:max-w-none">
        <DialogTitle className="sr-only">{media?.title ?? "Oynatıcı"}</DialogTitle>
        <DialogDescription className="sr-only">Tam ekran video oynatıcı</DialogDescription>

        {media?.media_type === "tv" && (
          <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full bg-black/70 px-3 py-1 text-xs text-white backdrop-blur">
            Sezon
            <Input type="number" min={1} value={season} onChange={(e) => setSeason(num(e.target.value))} className="h-7 w-14 border-white/20 px-2" />
            Bölüm
            <Input type="number" min={1} value={episode} onChange={(e) => setEpisode(num(e.target.value))} className="h-7 w-14 border-white/20 px-2" />
          </div>
        )}

        {src ? (
          <iframe
            key={src}
            src={src}
            title={media?.title}
            allowFullScreen
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="origin"
            className="size-full border-0"
          />
        ) : (
          <div className="flex size-full items-center justify-center p-6 text-center text-neutral-400">
            Oynatıcı adresi tanımlı değil. .env.local içindeki NEXT_PUBLIC_PLAYER_* alanlarını doldur.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
