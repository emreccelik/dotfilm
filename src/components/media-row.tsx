"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PosterCard from "@/components/poster-card";
import type { Media } from "@/types/media";

interface Props {
  title: ReactNode;
  items: Media[];
  href?: string;
  loading?: boolean;
  keepEmpty?: boolean;
}

export default function MediaRow({ title, items, href, loading, keepEmpty }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  if (!items.length && !keepEmpty) return null;

  return (
    <section className="space-y-2 px-4 md:px-12">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white md:text-2xl">{title}</h2>
        <div className="flex items-center gap-2">
          {href && (
            <Link href={href} className="mr-1 text-xs text-neutral-400 transition-colors hover:text-white md:text-sm">
              Hepsini Gör
            </Link>
          )}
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
        {loading ? (
          Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="aspect-2/3 w-32 shrink-0 rounded-lg bg-neutral-900 sm:w-36 md:w-44" />
          ))
        ) : items.length === 0 ? (
          <p className="py-10 text-sm text-neutral-500">Bu kategoride sonuç bulunamadı.</p>
        ) : (
          items.map((m) => (
            <PosterCard key={`${m.media_type}-${m.id}`} media={m} className="w-32 shrink-0 sm:w-36 md:w-44" />
          ))
        )}
      </div>
    </section>
  );
}