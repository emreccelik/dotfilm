"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Film, User } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useMedia } from "@/components/media-provider";
import { img } from "@/lib/image";
import type { Media, Person } from "@/types/media";

export default function PersonModal({ person, onClose }: { person: Person | null; onClose: () => void }) {
  const { openInfo } = useMedia();
  const [credits, setCredits] = useState<Media[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCredits([]);
    if (!person) return;
    let alive = true;
    setLoading(true);
    fetch(`/api/person/${person.id}`)
      .then((r) => r.json())
      .then((d) => alive && setCredits(d.credits ?? []))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [person]);

  const photo = img(person?.profile_path, "w500");

  return (
    <Dialog open={!!person} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="custom-scrollbar max-h-dvh gap-0 overflow-y-auto border-white/10 bg-neutral-950 p-4 sm:max-w-4xl md:p-8">
        <DialogDescription className="sr-only">Oyuncu bilgisi ve filmografisi</DialogDescription>
        {person && (
          <div className="flex flex-col gap-6 md:flex-row">
            <div className="w-40 shrink-0 space-y-3 md:w-56">
              <div className="relative aspect-2/3 w-full overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-white/10">
                {photo ? (
                  <Image src={photo} alt={person.name} fill sizes="14rem" className="object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center text-neutral-600"><User className="size-10" /></div>
                )}
              </div>
              <DialogTitle className="text-xl font-bold text-white md:text-2xl">{person.name}</DialogTitle>
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              <h3 className="text-lg font-semibold text-white">Film ve Diziler</h3>
              <div className="custom-scrollbar grid max-h-96 grid-cols-3 gap-3 overflow-y-auto overscroll-contain pr-2 sm:grid-cols-4">
                {loading
                  ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-2/3 w-full rounded-lg bg-neutral-900" />)
                  : credits.map((m) => {
                      const src = img(m.poster_path, "w185");
                      return (
                        <button
                          key={`${m.media_type}-${m.id}`}
                          type="button"
                          onClick={() => {
                            onClose();
                            openInfo(m);
                          }}
                          className="group text-left"
                        >
                          <div className="relative aspect-2/3 w-full overflow-hidden rounded-lg bg-neutral-900 ring-1 ring-white/10 transition group-hover:ring-white/40">
                            {src ? <Image src={src} alt={m.title} fill sizes="8rem" className="object-cover" /> : <Film className="m-auto size-6 text-neutral-600" />}
                          </div>
                          <p className="mt-1 truncate text-xs text-neutral-300">{m.title}</p>
                        </button>
                      );
                    })}
              </div>
              {!loading && credits.length === 0 && <p className="text-sm text-neutral-500">Kayıtlı film veya dizi bulunamadı.</p>}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}