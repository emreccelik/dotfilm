"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useArtwork } from "@/components/artwork-provider";
import { img } from "@/lib/image";
import { cn } from "@/lib/utils";
import type { Media } from "@/types/media";

interface Pic {
  path: string;
  w: number;
  h: number;
  lang: string | null;
}

export default function ArtworkPicker({ media, onClose }: { media: Media | null; onClose: () => void }) {
  const { get, save } = useArtwork();
  const [pics, setPics] = useState<{ posters: Pic[]; backdrops: Pic[] }>({ posters: [], backdrops: [] });
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"poster" | "backdrop">("poster");
  const [poster, setPoster] = useState<string | null>(null);
  const [backdrop, setBackdrop] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!media) return;
    const cur = get(media.media_type, media.id);
    setPoster(cur?.poster ?? media.poster_path);
    setBackdrop(cur?.backdrop ?? media.backdrop_path);
    setTab("poster");
    let alive = true;
    setLoading(true);
    fetch(`/api/images/${media.media_type}/${media.id}`)
      .then((r) => r.json())
      .then((d) => alive && setPics({ posters: d.posters ?? [], backdrops: d.backdrops ?? [] }))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [media]);

  if (!media) return <Dialog open={false} />;

  const list = tab === "poster" ? pics.posters : pics.backdrops;
  const selected = tab === "poster" ? poster : backdrop;

  async function commit(p: string | null, b: string | null) {
    if (!media) return;
    setSaving(true);
    // Orijinalle aynıysa kayıt tutma (varsayılan kalır)
    const ok = await save(media.media_type, media.id, {
      poster: p === media.poster_path ? null : p,
      backdrop: b === media.backdrop_path ? null : b,
    });
    setSaving(false);
    if (ok) onClose();
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="custom-scrollbar max-h-dvh gap-4 overflow-y-auto border-white/10 bg-neutral-950 p-4 sm:max-w-4xl md:p-8">
        <DialogTitle className="text-xl font-bold text-white md:text-2xl">Görselleri Düzenle · {media.title}</DialogTitle>
        <DialogDescription className="text-sm text-neutral-400">
          Seçtiğin görseller sadece senin hesabında, tüm cihazlarında geçerli olur.
        </DialogDescription>

        <div className="flex gap-6 border-b border-white/10">
          {(["poster", "backdrop"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn("relative pb-3 text-sm transition-colors hover:text-white", tab === t ? "text-white" : "text-neutral-500")}
            >
              {t === "poster" ? "Afişler" : "Arka Planlar"}
              {tab === t && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white" />}
            </button>
          ))}
        </div>

        <div
          className={cn(
            "custom-scrollbar grid max-h-96 gap-3 overflow-y-auto pr-2",
            tab === "poster" ? "grid-cols-3 sm:grid-cols-4 md:grid-cols-5" : "grid-cols-2 md:grid-cols-3",
          )}
        >
          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <Skeleton key={i} className={cn("w-full rounded-lg bg-neutral-900", tab === "poster" ? "aspect-2/3" : "aspect-video")} />
              ))
            : list.map((p) => {
                const on = selected === p.path;
                return (
                  <button
                    key={p.path}
                    type="button"
                    onClick={() => (tab === "poster" ? setPoster(p.path) : setBackdrop(p.path))}
                    className="group text-left"
                  >
                    <div
                      className={cn(
                        "relative w-full overflow-hidden rounded-lg bg-neutral-900 ring-2 transition",
                        tab === "poster" ? "aspect-2/3" : "aspect-video",
                        on ? "ring-white" : "ring-transparent group-hover:ring-white/40",
                      )}
                    >
                      <Image
                        src={img(p.path, tab === "poster" ? "w342" : "w500")!}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 12rem, 8rem"
                        className="object-cover"
                      />
                      {on && (
                        <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-white text-black">
                          <Check className="size-4" />
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      {p.w}x{p.h}
                      {p.lang ? ` · ${p.lang.toUpperCase()}` : ""}
                    </p>
                  </button>
                );
              })}
        </div>
        {!loading && list.length === 0 && <p className="text-sm text-neutral-500">Bu yapım için başka görsel bulunamadı.</p>}

        <div className="flex flex-wrap gap-3">
          <Button disabled={saving} onClick={() => commit(poster, backdrop)} className="rounded-full bg-white px-6 text-black hover:bg-white/80">
            {saving ? "Kaydediliyor..." : "Kaydet"}
          </Button>
          <Button
            variant="outline"
            disabled={saving}
            onClick={() => commit(media.poster_path, media.backdrop_path)}
            className="rounded-full border-white/30 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white"
          >
            Varsayılana dön
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}