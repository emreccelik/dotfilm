"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Media } from "@/types/media";
import { useLibrary } from "@/components/library-provider";
import MediaModal from "@/components/media-modal";
import PlayerDialog from "@/components/player-dialog";

interface Ctx {
  openInfo: (m: Media) => void;
  openPlayer: (m: Media) => void;
}

const MediaContext = createContext<Ctx | null>(null);

export function useMedia() {
  const c = useContext(MediaContext);
  if (!c) throw new Error("MediaProvider eksik");
  return c;
}

export function MediaProvider({ children }: { children: ReactNode }) {
  const [info, setInfo] = useState<Media | null>(null);
  const [player, setPlayer] = useState<Media | null>(null);
  const { addHistory } = useLibrary();

  const value = useMemo<Ctx>(
    () => ({
      openInfo: setInfo,
      openPlayer: (m) => {
        setInfo(null);
        setPlayer(m);
        addHistory(m);
      },
    }),
    [addHistory],
  );

  return (
    <MediaContext.Provider value={value}>
      {children}
      <MediaModal media={info} onClose={() => setInfo(null)} onPlay={value.openPlayer} />
      <PlayerDialog media={player} onClose={() => setPlayer(null)} />
    </MediaContext.Provider>
  );
}
