"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import PosterCard from "@/components/poster-card";
import type { Media } from "@/types/media";

export default function MediaRow({ title, items }: { title: string; items: Media[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  if (!items.length) return null;

  return (
    <section className="space-y-2 px-4 md:px-12">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white md:text-2xl">{title}</h2>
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
        {items.map((m) => (
          <PosterCard key={`${m.media_type}-${m.id}`} media={m} className="w-32 shrink-0 sm:w-36 md:w-44" />
        ))}
      </div>
    </section>
  );
}
