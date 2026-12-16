"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";

interface Art {
  poster?: string | null;
  backdrop?: string | null;
}

interface Ctx {
  loading: boolean;
  get: (type: string, id: number) => Art | undefined;
  save: (type: "movie" | "tv", id: number, art: Art) => Promise<boolean>;
}

const ArtworkContext = createContext<Ctx | null>(null);
const key = (type: string, id: number) => `${type}:${id}`;

export function useArtwork() {
  const c = useContext(ArtworkContext);
  if (!c) throw new Error("ArtworkProvider eksik");
  return c;
}

// Kullanıcının seçtiği görsel varsa onu, yoksa orijinali döndürür
export function useArt(m?: { id: number; media_type: string; poster_path: string | null; backdrop_path: string | null }) {
  const { get } = useArtwork();
  const a = m ? get(m.media_type, m.id) : undefined;
  return { poster: a?.poster ?? m?.poster_path ?? null, backdrop: a?.backdrop ?? m?.backdrop_path ?? null };
}

export function ArtworkProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useUser();
  const [map, setMap] = useState<Record<string, Art>>({});
  const [loading, setLoading] = useState(true);

    useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setMap({});
      setLoading(false);
      return;
    }
    fetch("/api/artwork")
      .then((r) => r.json())
      .then((rows) => {
        if (!Array.isArray(rows)) return;
        const m: Record<string, Art> = {};
        for (const r of rows) m[key(r.media_type, r.tmdb_id)] = { poster: r.poster_path, backdrop: r.backdrop_path };
        setMap(m);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isLoaded, isSignedIn]);

  const get = useCallback((type: string, id: number) => map[key(type, id)], [map]);

  const save = useCallback(async (type: "movie" | "tv", id: number, art: Art) => {
    try {
      const res = await fetch("/api/artwork", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tmdb_id: id, media_type: type, poster_path: art.poster ?? null, backdrop_path: art.backdrop ?? null }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? "");
      }
      setMap((prev) => {
        const n = { ...prev };
        if (art.poster || art.backdrop) n[key(type, id)] = art;
        else delete n[key(type, id)];
        return n;
      });
      toast.success("Görseller kaydedildi");
      return true;
    } catch (e) {
      toast.error(e instanceof Error && e.message ? `Kaydedilemedi: ${e.message}` : "Kaydedilemedi");
      return false;
    }
  }, []);

    const value = useMemo(() => ({ get, save, loading }), [get, save, loading]);
  return <ArtworkContext.Provider value={value}>{children}</ArtworkContext.Provider>;
}