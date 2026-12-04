"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import ContinueCard from "@/components/continue-card";
import { useLibrary } from "@/components/library-provider";
import { isFinished } from "@/lib/library-utils";
import { toMedia } from "@/lib/library-utils";

export default function ContinueWatching() {
  const { items, toggle } = useLibrary();
  const ref = useRef<HTMLDivElement>(null);
  const list = items.filter((i) => i.list_type === "history" && !isFinished(i)).slice(0, 12);

  if (!list.length) return null;

  const scroll = (dir: number) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="space-y-2 px-4 md:px-12">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white md:text-2xl">Kaldığın Yerden Devam Et</h2>
        <div className="flex gap-2">
          {[-1, 1].map((d) => (
            <Button
              key={d}
              size="icon"
              variant="outline"
              aria-label={d < 0 ? "Sola kaydır" : "Sağa kaydır"}
              onClick={() => scroll(d)}
              className="size-8 rounded-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              {d < 0 ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
            </Button>
          ))}
        </div>
      </div>
      <div ref={ref} className="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-1 py-3 md:gap-4">
        {list.map((i) => (
          <ContinueCard key={`${i.media_type}-${i.tmdb_id}`} item={i} onRemove={() => toggle("history", toMedia(i))} className="w-64 shrink-0 md:w-80" />
        ))}
      </div>
    </section>
  );
}
