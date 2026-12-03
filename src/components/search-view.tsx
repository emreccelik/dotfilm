"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import PosterCard from "@/components/poster-card";
import type { Media } from "@/types/media";

export default function SearchView() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Media[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setResults([]);
      setSearched(false);
      return;
    }
    let alive = true;
    const t = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(term)}`)
        .then((r) => r.json())
        .then((d) => alive && (setResults(d.results ?? []), setSearched(true)))
        .catch(() => {})
        .finally(() => alive && setLoading(false));
    }, 400);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);

  return (
    <div className="min-h-dvh px-4 pt-24 md:px-12">
      <div className="relative mx-auto max-w-2xl">
        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-neutral-500" />
        <Input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Film veya dizi ara..."
          className="h-12 rounded-full border-white/10 bg-neutral-900 pl-12 text-base text-white"
        />
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7 md:gap-3 lg:grid-cols-10">
        {loading
          ? Array.from({ length: 20 }, (_, i) => <Skeleton key={i} className="aspect-2/3 w-full rounded-lg bg-neutral-900" />)
          : results.map((m) => <PosterCard key={`${m.media_type}-${m.id}`} media={m} />)}
      </div>

      {searched && !loading && results.length === 0 && (
        <p className="mt-10 text-center text-neutral-500">Sonuç bulunamadı.</p>
      )}
    </div>
  );
}
