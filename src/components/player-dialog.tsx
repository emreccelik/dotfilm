"use client";

import { useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { epCode } from "@/lib/library-utils";
import { playerUrl } from "@/lib/player";
import type { PlayerState } from "@/types/media";

type Obj = Record<string, unknown>;

// Oynatıcının postMessage ile yolladığı süre bilgisini okur: { currentTime, duration } (veya data içinde)
function pick(o: Obj) {
  const t = Number(o.currentTime ?? o.time ?? o.timestamp);
  const d = Number(o.duration ?? o.total);
  return t > 0 && d > 0 ? { t, d } : null;
}
function extract(raw: unknown) {
  let v = raw;
  if (typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch {
      return null;
    }
  }
  if (!v || typeof v !== "object") return null;
  const o = v as Obj;
  return pick(o) ?? (o.data && typeof o.data === "object" ? pick(o.data as Obj) : null);
}

interface Props {
  player: PlayerState | null;
  onClose: () => void;
  onProgress: (progress: number, duration: number) => void;
}

export default function PlayerDialog({ player, onClose, onProgress }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const last = useRef({ t: 0, d: 0, saved: 0 });
  const cb = useRef(onProgress);

  useEffect(() => {
    cb.current = onProgress;
  });

  useEffect(() => {
    if (!player) return;
    const state = last.current;
    state.t = 0;
    state.d = 0;
    state.saved = 0;

    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      const p = extract(e.data);
      if (!p) return;
      state.t = p.t;
      state.d = p.d;
      if (Date.now() - state.saved > 15000) {
        state.saved = Date.now();
        cb.current(Math.floor(p.t), Math.floor(p.d));
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      if (state.d > 0) cb.current(Math.floor(state.t), Math.floor(state.d));
    };
  }, [player]);

  const src = player
    ? playerUrl(player.media.media_type, player.media.id, player.season, player.episode, player.start)
    : null;
  const title = player
    ? player.season
      ? `${player.media.title} · ${epCode(player.season, player.episode ?? 1)}`
      : player.media.title
    : "Oynatıcı";

  return (
    <Dialog open={!!player} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="h-dvh w-screen max-w-none gap-0 rounded-none border-0 bg-black p-0 sm:max-w-none">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">Tam ekran video oynatıcı</DialogDescription>
        {src ? (
          <iframe
            key={src}
            ref={frame}
            src={src}
            title={title}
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
