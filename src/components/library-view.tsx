"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useClerk, useUser } from "@clerk/nextjs";
import { Bookmark, Eye, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ContinueCard from "@/components/continue-card";
import { useLibrary } from "@/components/library-provider";
import PosterCard from "@/components/poster-card";
import { toMedia } from "@/lib/library-utils";
import { cn } from "@/lib/utils";
import type { ListType } from "@/types/media";

const TABS: { key: ListType; label: string; desc: string }[] = [
  { key: "watchlist", label: "İzleme Listesi", desc: "İzlemeyi planladığın film ve diziler" },
  { key: "favorite", label: "Favoriler", desc: "En sevdiğin film ve diziler" },
  { key: "history", label: "Geçmiş", desc: "Son oynattığın film ve diziler" },
  { key: "watched", label: "İzlenenler", desc: "İzlediğin film ve diziler" },
];
const ICONS = { watchlist: Bookmark, favorite: Heart, watched: Eye } as const;

const KIND_OPTIONS = [
  { value: "all", label: "Tümü" },
  { value: "movie", label: "Filmler" },
  { value: "tv", label: "Diziler" },
];

export default function LibraryView() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { openSignIn, openSignUp } = useClerk();
  const lib = useLibrary();
  const [tab, setTab] = useState<ListType>("watchlist");
  const [kind, setKind] = useState("all");

  if (!isLoaded) return null;

  if (!isSignedIn) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="text-2xl font-bold text-white md:text-4xl">Alanınızı görmek için giriş yapınız</h1>
        <p className="max-w-md text-sm text-neutral-400 md:text-base">
          İzleme listeleriniz, favorileriniz, geçmiş ve izlenen filmlerinizi görmek için giriş yapmanız gerekmektedir.
        </p>
        <div className="mt-2 flex gap-3">
          <Button onClick={() => openSignIn()} className="rounded-full bg-white px-6 text-black hover:bg-white/80">Giriş Yap</Button>
          <Button variant="outline" onClick={() => openSignUp()} className="rounded-full border-white/30 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white">Kayıt Ol</Button>
        </div>
      </div>
    );
  }

  const current = TABS.find((t) => t.key === tab)!;
  const shown = lib.items.filter((i) => i.list_type === tab && (kind === "all" || i.media_type === kind));

  return (
    <div className="min-h-dvh px-4 pt-24 md:px-12">
      <h1 className="text-3xl font-bold text-white md:text-4xl">Alanım</h1>
      <p className="mt-1 text-sm text-neutral-400">{user?.primaryEmailAddress?.emailAddress}</p>
      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
        {[
          { n: lib.count("watchlist"), l: "İstek Listesi" },
          { n: lib.count("watched"), l: "İzlenenler" },
          { n: lib.count("favorite"), l: "Favoriler" },
        ].map((s) => (
          <div key={s.l} className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{s.n}</span>
            <span className="text-sm text-neutral-400">{s.l}</span>
          </div>
        ))}
      </div>

      <div className="no-scrollbar mt-8 flex gap-6 overflow-x-auto border-b border-white/10">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn("relative whitespace-nowrap pb-3 text-sm transition-colors hover:text-white", tab === t.key ? "text-white" : "text-neutral-500")}
          >
            {t.label}
            {tab === t.key && <motion.span layoutId="tab-underline" className="absolute inset-x-0 bottom-0 h-0.5 bg-white" />}
          </button>
        ))}
      </div>

      <div className="mt-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white md:text-2xl">{current.label}</h2>
          <p className="text-sm text-neutral-400">({current.desc})</p>
        </div>
        <Select value={kind} onValueChange={(v) => v && setKind(v)} items={KIND_OPTIONS}>
          <SelectTrigger className="w-32 border-white/10 bg-neutral-900 text-white md:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {KIND_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {tab === "history" ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {lib.loading
            ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-video w-full rounded-lg bg-neutral-900" />)
            : shown.map((i) => (
                <ContinueCard key={`${i.media_type}-${i.tmdb_id}`} item={i} onRemove={() => lib.toggle("history", toMedia(i))} />
              ))}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 md:gap-4 lg:grid-cols-8">
          {lib.loading
            ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-2/3 w-full rounded-lg bg-neutral-900" />)
            : shown.map((i) => {
                const m = toMedia(i);
                const Icon = ICONS[tab as keyof typeof ICONS];
                return (
                  <PosterCard key={`${i.media_type}-${i.tmdb_id}`} media={m}>
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label="Listeden kaldır"
                      onClick={() => lib.toggle(tab, m)}
                      className="absolute right-2 top-2 size-8 rounded-full border-white/30 bg-black/60 text-white backdrop-blur hover:bg-white hover:text-black"
                    >
                      <Icon className="size-4 fill-current" />
                    </Button>
                  </PosterCard>
                );
              })}
        </div>
      )}

      {!lib.loading && shown.length === 0 && <p className="py-16 text-center text-neutral-500">Burada henüz bir şey yok.</p>}
    </div>
  );
}
