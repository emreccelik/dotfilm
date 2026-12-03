"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";
import type { LibraryItem, ListType, Media } from "@/types/media";

export type MediaRef = Pick<Media, "id" | "media_type" | "title" | "poster_path">;

const LABEL: Record<ListType, string> = {
  watchlist: "İzleme Listesi",
  favorite: "Favoriler",
  watched: "İzlenenler",
  history: "Geçmiş",
};

interface Ctx {
  items: LibraryItem[];
  loading: boolean;
  has: (list: ListType, m: Pick<MediaRef, "id" | "media_type">) => boolean;
  count: (list: ListType) => number;
  toggle: (list: ListType, m: MediaRef) => Promise<void>;
  addHistory: (m: MediaRef) => void;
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
  created_at: new Date().toISOString(),
});

const same = (i: LibraryItem, list: ListType, m: Pick<MediaRef, "id" | "media_type">) =>
  i.list_type === list && i.tmdb_id === m.id && i.media_type === m.media_type;

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setItems([]);
      setLoading(false);
      return;
    }
    fetch("/api/library")
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => toast.error("Alanın yüklenemedi"))
      .finally(() => setLoading(false));
  }, [isLoaded, isSignedIn]);

  const has = useCallback(
    (list: ListType, m: Pick<MediaRef, "id" | "media_type">) => items.some((i) => same(i, list, m)),
    [items],
  );
  const count = useCallback((list: ListType) => items.filter((i) => i.list_type === list).length, [items]);

  const toggle = useCallback(
    async (list: ListType, m: MediaRef) => {
      if (!isSignedIn) {
        toast("Önce giriş yapmalısın");
        openSignIn();
        return;
      }
      const exists = items.some((i) => same(i, list, m));
      const entry = toEntry(list, m);
      setItems((prev) => (exists ? prev.filter((i) => !same(i, list, m)) : [entry, ...prev]));
      try {
        const res = exists
          ? await fetch(
              `/api/library?${new URLSearchParams({ list_type: list, tmdb_id: String(m.id), media_type: m.media_type })}`,
              { method: "DELETE" },
            )
          : await fetch("/api/library", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(entry),
            });
        if (!res.ok) throw new Error();
        toast.success(`${LABEL[list]}: ${exists ? "kaldırıldı" : "eklendi"}`);
      } catch {
        setItems((prev) => (exists ? [entry, ...prev] : prev.filter((i) => !same(i, list, m))));
        toast.error("İşlem başarısız oldu");
      }
    },
    [items, isSignedIn, openSignIn],
  );

  const addHistory = useCallback(
    (m: MediaRef) => {
      if (!isSignedIn) return;
      const entry = toEntry("history", m);
      setItems((prev) => [entry, ...prev.filter((i) => !same(i, "history", m))]);
      fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      }).catch(() => {});
    },
    [isSignedIn],
  );

  const value = useMemo(
    () => ({ items, loading, has, count, toggle, addHistory }),
    [items, loading, has, count, toggle, addHistory],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}
