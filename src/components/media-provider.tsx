"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { Media, PlayerState, PlayOpts } from "@/types/media";
import { useLibrary } from "@/components/library-provider";
import MediaModal from "@/components/media-modal";
import PlayerDialog from "@/components/player-dialog";
import ArtworkPicker from "@/components/artwork-picker";

interface Ctx {
  openInfo: (m: Media) => void;
  openPlayer: (m: Media, opts?: PlayOpts) => void;
}

const MediaContext = createContext<Ctx | null>(null);

export function useMedia() {
  const c = useContext(MediaContext);
  if (!c) throw new Error("MediaProvider eksik");
  return c;
}

export function MediaProvider({ children }: { children: ReactNode }) {
  const [info, setInfo] = useState<Media | null>(null);
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const current = useRef<PlayerState | null>(null);
  const lib = useLibrary();

    const [art, setArt] = useState<Media | null>(null);
  const openArtwork = useCallback((m: Media) => {
    setInfo(null);
    setArt(m);
  }, []);

  const openPlayer = useCallback(
    (m: Media, opts?: PlayOpts) => {
      if (!lib.requireAuth()) return;
      const tv = m.media_type === "tv";
      const h = lib.getHistory(m);
      const season = tv ? (opts?.season ?? h?.season ?? 1) : undefined;
      const episode = tv ? (opts?.episode ?? h?.episode ?? 1) : undefined;
      const sameEp = !tv || (h?.season === season && h?.episode === episode);
      const finished = !!h?.duration && (h.progress ?? 0) / h.duration > 0.95;
      const start = h && sameEp && !finished ? (h.progress ?? 0) : 0;
      const episodeTitle = tv ? (opts?.episodeTitle ?? (sameEp ? (h?.episode_title ?? undefined) : undefined)) : undefined;

      const state: PlayerState = { media: m, season, episode, episodeTitle, start };
      current.current = state;
      setInfo(null);
      setPlayer(state);
      lib.recordPlay(m, {
        season,
        episode,
        episodeTitle,
        progress: start,
        duration: sameEp ? (h?.duration ?? undefined) : undefined,
      });
    },
    [lib],
  );

    const saveProgress = useCallback(
    (progress: number, duration: number, season?: number, episode?: number) => {
      let s = current.current;
      if (!s) return;
      // Oynatıcı bölüm bilgisini yolluyorsa ve bölüm değiştiyse kaydı ona göre güncelle
      if (s.media.media_type === "tv" && season && episode && (season !== s.season || episode !== s.episode)) {
        s = { ...s, season, episode, episodeTitle: undefined };
        current.current = s;
      }
      lib.recordPlay(s.media, { season: s.season, episode: s.episode, episodeTitle: s.episodeTitle, progress, duration });
    },
    [lib],
  );

  const value = useMemo<Ctx>(() => ({ openInfo: setInfo, openPlayer }), [openPlayer]);

  return (
    <MediaContext.Provider value={value}>
      {children}
      <MediaModal onEditArt={openArtwork} media={info} onClose={() => setInfo(null)} onPlay={openPlayer} />
        <ArtworkPicker
        media={art}
        onClose={() => {
          if (art) setInfo(art);
          setArt(null);
        }}
      />
      <PlayerDialog player={player} onClose={() => setPlayer(null)} onProgress={saveProgress} />
    </MediaContext.Provider>
  );
}
