"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { img } from "@/lib/image";

interface Season {
  number: number;
  count: number;
}
interface Episode {
  number: number;
  name: string;
  overview: string;
  still_path: string | null;
  runtime: number | null;
}

interface Props {
  tvId: number;
  onPlay: (season: number, episode: number, title: string) => void;
}

export default function EpisodeList({ tvId, onPlay }: Props) {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [season, setSeason] = useState<number | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch(`/api/tv/${tvId}/episodes${picked ? `?season=${picked}` : ""}`)
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setSeasons(d.seasons ?? []);
        setSeason(d.season ?? null);
        setEpisodes(d.episodes ?? []);
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [tvId, picked]);

  if (!loading && seasons.length === 0) return null;

  const options = seasons.map((s) => ({ value: String(s.number), label: `Sezon ${s.number}` }));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <hr className="border-white/10" />
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white md:text-xl">Bölümler</h3>
        {options.length > 0 && (
          <Select value={String(season ?? "")} onValueChange={(v) => v && setPicked(Number(v))} items={options}>
            <SelectTrigger className="w-36 border-white/10 bg-neutral-900 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div
  key={season ?? 0}
  className="custom-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pr-2"
>
        {loading
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl bg-neutral-900 md:h-28" />)
          : episodes.map((e) => {
              const still = img(e.still_path, "w300");
              return (
                <button
                  key={e.number}
                  type="button"
                  onClick={() => onPlay(season ?? 1, e.number, e.name)}
                  className="group flex w-full gap-3 rounded-xl border border-white/10 bg-neutral-900/60 p-3 text-left transition-colors hover:border-white/30 hover:bg-neutral-900 md:gap-4 md:p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-3">
                      <span className="text-lg font-bold text-neutral-500 md:text-2xl">{e.number}</span>
                      <h4 className="truncate text-sm font-semibold text-white md:text-base">{e.name}</h4>
                    </div>
                    <p className="mt-1 line-clamp-3 text-xs text-neutral-400 md:text-sm">
                      {e.overview || "Bu bölüm için henüz bir özet yok."}
                    </p>
                  </div>
                  <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-neutral-800 md:w-48">
                    {still && <Image src={still} alt={e.name} fill sizes="12rem" className="object-cover" />}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                      <Play className="size-6 fill-white text-white" />
                    </div>
                  </div>
                </button>
              );
            })}
      </div>
    </div>
  );
}
