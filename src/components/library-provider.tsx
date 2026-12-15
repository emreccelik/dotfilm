"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";
import type { LibraryItem, ListType, Media } from "@/types/media";

export type MediaRef = Pick<Media, "id" | "media_type" | "title" | "poster_path"> & {
  backdrop_path?: string | null;
};

interface PlayInfo {
  season?: number;
  episode?: number;
  episodeTitle?: string;
  progress?: number;
  duration?: number;
}

const MESSAGES: Record<ListType, { add: string; remove: string }> = {
  watchlist: { add: "İzleme listesine eklendi", remove: "İzleme listesinden kaldırıldı" },
  favorite: { add: "Favorilere eklendi", remove: "Favorilerden kaldırıldı" },
  watched: { add: "İzlenenlere eklendi", remove: "İzlenenlerden kaldırıldı" },
  history: { add: "Geçmişe eklendi", remove: "Geçmişten kaldırıldı" },
};

interface Ctx {
  items: LibraryItem[];
  loading: boolean;
  has: (list: ListType, m: Pick<MediaRef, "id" | "media_type">) => boolean;
  count: (list: ListType) => number;
  toggle: (list: ListType, m: MediaRef) => Promise<void>;
  requireAuth: () => boolean;
  getHistory: (m: Pick<MediaRef, "id" | "media_type">) => LibraryItem | undefined;
  recordPlay: (m: MediaRef, info: PlayInfo) => void;
}

const LibraryContext = createContext<Ctx | null>(null);

export function useLibrary() {
  const c = useContext(LibraryContext);
  if (!c) throw new Error("LibraryProvider eksik");
  return c;
}

const toEntry = (list: ListType, m: MediaRef): LibraryItem => ({
  tmdb_id: m.id,
  media_type: m.media_type,
  list_type: list,
  title: m.title,
  poster_path: m.poster_path,
  backdrop_path: m.backdrop_path ?? null,
  created_at: new Date().toISOString(),
});

const same = (i: LibraryItem, list: ListType, m: Pick<MediaRef, "id" | "media_type">) =>
  i.list_type === list && i.tmdb_id === m.id && i.media_type === m.media_type;

let queue: Promise<unknown> = Promise.resolve();
function post(entry: LibraryItem) {
  const run = async () => {
    const res = await fetch("/api/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new Error(d.error ?? "");
    }
  };
  const p = queue.then(run, run);
  queue = p.catch(() => {});
  return p;
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useUser();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

    const load = useCallback(() => {
    fetch("/api/library")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) setItems(d);
        else toast.error(`Alanın yüklenemedi: ${d?.error ?? "bilinmeyen hata"}`, { id: "lib-load" });
      })
      .catch(() => toast.error("Alanın yüklenemedi", { id: "lib-load" }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setItems([]);
      setLoading(false);
      return;
    }
    load();
  }, [isLoaded, isSignedIn, load]);

  useEffect(() => {
    if (!isSignedIn) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [isSignedIn, load]);

  const requireAuth = useCallback(() => {
    if (isSignedIn) return true;
    toast("Önce giriş yapmalısınız", { id: "auth-required", position: "top-center" });
    return false;
  }, [isSignedIn]);

  const has = useCallback(
    (list: ListType, m: Pick<MediaRef, "id" | "media_type">) => items.some((i) => same(i, list, m)),
    [items],
  );
  const count = useCallback((list: ListType) => items.filter((i) => i.list_type === list).length, [items]);
  const getHistory = useCallback(
    (m: Pick<MediaRef, "id" | "media_type">) => items.find((i) => same(i, "history", m)),
    [items],
  );

  const toggle = useCallback(
    async (list: ListType, m: MediaRef) => {
      if (!requireAuth()) return;
      const exists = items.some((i) => same(i, list, m));
      const entry = toEntry(list, m);
      setItems((prev) => (exists ? prev.filter((i) => !same(i, list, m)) : [entry, ...prev]));
      try {
        if (exists) {
          const res = await fetch(
            `/api/library?${new URLSearchParams({ list_type: list, tmdb_id: String(m.id), media_type: m.media_type })}`,
            { method: "DELETE" },
          );
          if (!res.ok) {
            const d = await res.json().catch(() => ({}));
            throw new Error(d.error ?? "");
          }
        } else {
          await post(entry);
        }
        toast.success(exists ? MESSAGES[list].remove : MESSAGES[list].add);
      } catch (e) {
        setItems((prev) => (exists ? [entry, ...prev] : prev.filter((i) => !same(i, list, m))));
        toast.error(e instanceof Error && e.message ? `İşlem başarısız: ${e.message}` : "İşlem başarısız oldu");
      }
    },
    [items, requireAuth],
  );

  // İzleme başlayınca ve ilerleme geldikçe geçmişe yazar (dizide başlık başına tek satır)
  const recordPlay = useCallback(
    (m: MediaRef, info: PlayInfo) => {
      if (!isSignedIn) return;
      const entry: LibraryItem = {
        ...toEntry("history", m),
        season: info.season ?? null,
        episode: info.episode ?? null,
        episode_title: info.episodeTitle ?? null,
        progress: info.progress ?? null,
        duration: info.duration ?? null,
      };
      setItems((prev) => [entry, ...prev.filter((i) => !same(i, "history", m))]);
      post(entry).catch((e) =>
        toast.error(e instanceof Error && e.message ? `Geçmiş kaydedilemedi: ${e.message}` : "Geçmiş kaydedilemedi", {
          id: "history-error",
        }),
      );
    },
    [isSignedIn],
  );

  const value = useMemo(
    () => ({ items, loading, has, count, toggle, requireAuth, getHistory, recordPlay }),
    [items, loading, has, count, toggle, requireAuth, getHistory, recordPlay],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}
