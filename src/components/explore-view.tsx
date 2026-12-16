"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Loader2, Search, SlidersHorizontal, User } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PosterCard from "@/components/poster-card";
import { COUNTRIES, MOVIE_GENRES, TV_GENRES } from "@/lib/genres";
import { img } from "@/lib/image";
import { cn } from "@/lib/utils";
import type { Media, Person } from "@/types/media";
import PersonModal from "@/components/person-modal";

type Kind = "movie" | "tv" | "person" | "director";
type Item = Media | Person;

const keyOf = (i: Item) => `${i.media_type}-${i.id}`;
const THIS_YEAR = new Date().getFullYear();

const KINDS = [
  { value: "movie", label: "Film" },
  { value: "tv", label: "Dizi" },
  { value: "person", label: "Oyuncu" },
  { value: "director", label: "Yönetmen" },
];
const SORTS = [
  { value: "popularity.desc", label: "En popüler" },
  { value: "vote_average.desc", label: "En iyi puan" },
  { value: "date.desc", label: "En yeniler" },
  { value: "date.asc", label: "En eskiler" },
    { value: "airing.desc", label: "Yeni bölümü çıkanlar" },
];
const YEARS = [
  { value: "all", label: "Tümü" },
  ...Array.from({ length: THIS_YEAR - 1949 }, (_, i) => ({ value: String(THIS_YEAR - i), label: String(THIS_YEAR - i) })),
];
const COUNTRY_OPTS = [{ value: "all", label: "Tümü" }, ...COUNTRIES.map((c) => ({ value: c.code, label: c.name }))];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium uppercase tracking-wide text-neutral-400">{label}</label>
      {children}
    </div>
  );
}

function Pick({ value, onChange, options, disabled }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; disabled?: boolean }) {
  return (
    <Select
  value={value}
  onValueChange={(v) => v && onChange(v)}
  items={options}
  disabled={disabled}
>
      <SelectTrigger className="w-full border-white/10 bg-neutral-900 text-white">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function PersonCard({ person, onClick }: { person: Person; onClick: () => void }) {
  const src = img(person.profile_path, "w342");
  return (
    <button type="button" onClick={onClick} className="group block w-full text-left">
      <div className="relative aspect-2/3 w-full overflow-hidden rounded-lg bg-neutral-900 ring-1 ring-white/10 transition duration-300 group-hover:scale-105 group-hover:ring-white/40">
        {src ? (
          <Image src={src} alt={person.name} fill sizes="(min-width: 768px) 11rem, 9rem" className="object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-neutral-600"><User className="size-8" /></div>
        )}
      </div>
      <p className="mt-2 truncate text-xs text-neutral-300">{person.name}</p>
    </button>
  );
}

interface Props {
  initialType: Kind;
  initialGenre?: string;
  initialQuery?: string;
  lockType?: boolean;
  initialSort?: string;
}

export default function ExploreView({ initialType, initialGenre, initialQuery, initialSort, lockType }: Props) {
  const [kind, setKind] = useState<Kind>(initialType);
  const [q, setQ] = useState(initialQuery ?? "");
  const [dq, setDq] = useState(initialQuery ?? "");
  const [sort, setSort] = useState(initialSort ?? "popularity.desc");
  const [genre, setGenre] = useState(initialGenre ?? "all");
  const [rating, setRating] = useState(0);
  const [ratingDraft, setRatingDraft] = useState(0);
  const [year, setYear] = useState("all");
  const [country, setCountry] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [person, setPerson] = useState<Person | null>(null);

  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const pageRef = useRef(1);
  const busy = useRef(false);
  const gen = useRef(0);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDq(q.trim()), 400);
    return () => clearTimeout(t);
  }, [q]);

  const params = useMemo(() => {
    const p = new URLSearchParams({ type: kind, sort });
    if (dq) p.set("q", dq);
    if (genre !== "all") p.set("genre", genre);
    if (rating > 0) p.set("rating", String(rating));
    if (year !== "all") p.set("year", year);
    if (country !== "all") p.set("country", country);
    return p.toString();
  }, [kind, sort, dq, genre, rating, year, country]);

  const fetchPage = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    const g = gen.current;
    try {
      const res = await fetch(`/api/discover?${params}&page=${pageRef.current}`);
      const data: { results: Item[]; total_pages: number } = await res.json();
      if (g !== gen.current) return;
      setItems((prev) => {
        const seen = new Set(prev.map(keyOf));
        return [...prev, ...data.results.filter((r) => !seen.has(keyOf(r)))];
      });
      pageRef.current += 1;
      setHasMore(pageRef.current <= Math.min(data.total_pages, 500));
    } catch {
      if (g === gen.current) {
        toast.error("Liste yüklenemedi");
        setHasMore(false);
      }
    } finally {
      if (g === gen.current) {
        busy.current = false;
        setLoading(false);
      }
    }
  }, [params]);

  // filtre değişince listeyi sıfırla
  useEffect(() => {
    gen.current += 1;
    busy.current = false;
    pageRef.current = 1;
    setItems([]);
    setHasMore(true);
    fetchPage();
  }, [fetchPage]);

  // aşağı kaydırdıkça yenisini yükle
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && hasMore) fetchPage();
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
    }, [fetchPage, hasMore, items.length, loading]);

  const genreOpts = [
    { value: "all", label: "Tümü" },
    ...Object.entries(kind === "tv" ? TV_GENRES : MOVIE_GENRES).map(([id, name]) => ({ value: id, label: name })),
  ];
  const isPerson = kind === "person" || kind === "director";
  const heading = kind === "movie" ? "Filmleri" : kind === "tv" ? "Dizileri" : kind === "director" ? "Yönetmenleri" : "Oyuncuları";

  return (
    <div className="flex min-h-dvh flex-col gap-6 px-4 pt-24 md:flex-row md:px-12">
      <Button
        variant="outline"
        onClick={() => setShowFilters((s) => !s)}
        className="w-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white md:hidden"
      >
        <SlidersHorizontal /> Filtreler
      </Button>

      <aside className={cn("w-full space-y-5 md:sticky md:top-24 md:block md:w-64 md:shrink-0 md:self-start", showFilters ? "block" : "hidden")}>
        <Field label="Ara">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={isPerson ? (kind === "director" ? "Yönetmen ara..." : "Oyuncu ara...") : kind === "tv" ? "Dizi ara..." : "Film ara..."}
              className="border-white/10 bg-neutral-900 pl-9 text-white"
            />
          </div>
        </Field>
                {lockType ? (
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
            Tür : <span className="text-sm normal-case text-white">{kind === "tv" ? "Dizi" : "Film"}</span>
          </p>
        ) : (
          <Field label="Tür">
            <Pick
              value={kind}
              options={KINDS}
              onChange={(v) => {
                setKind(v as Kind);
                if (v !== "tv" && sort === "airing.desc") setSort("popularity.desc");
                setGenre("all");
              }}
            />
          </Field>
        )}
        <Field label="Sıralama">
          <Pick
  value={sort}
  onChange={setSort}
  options={kind === "tv" ? SORTS : SORTS.filter((s) => s.value !== "airing.desc")}
  disabled={isPerson}
/>
        </Field>
        <Field label="Kategori">
          <Pick value={genre} onChange={setGenre} options={genreOpts} disabled={isPerson} />
        </Field>
        <Field label={`Minimum puan: ${ratingDraft.toFixed(1)}`}>
          <Slider
  min={0}
  max={10}
  step={0.5}
  value={[ratingDraft]}
  disabled={isPerson}
  onValueChange={(v) => setRatingDraft(Array.isArray(v) ? v[0] : v)}
  onValueCommitted={(v) => setRating(Array.isArray(v) ? v[0] : v)}
/>
        </Field>
        <Field label="Yıl">
          <Pick value={year} onChange={setYear} options={YEARS} disabled={isPerson} />
        </Field>
        <Field label="Yapım ülkesi">
          <Pick value={country} onChange={setCountry} options={COUNTRY_OPTS} disabled={isPerson || !!dq} />
        </Field>
      </aside>

      <section className="min-w-0 flex-1">
        <h1 className="mb-5 text-2xl font-bold text-white md:text-3xl">{heading} Keşfet</h1>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 md:gap-3 lg:grid-cols-7 xl:grid-cols-8 2xl:grid-cols-10">
          {items.map((item) =>
            item.media_type === "person" ? <PersonCard key={keyOf(item)} person={item} onClick={() => setPerson(item)} /> : <PosterCard key={keyOf(item)} media={item} />,
          )}
          {loading && items.length === 0 &&
            Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="aspect-2/3 w-full rounded-lg bg-neutral-900" />)}
        </div>

        {!loading && items.length === 0 && <p className="py-20 text-center text-neutral-500">Sonuç bulunamadı.</p>}

        <div ref={sentinel} className="flex h-16 items-center justify-center">
          {loading && items.length > 0 && <Loader2 className="size-5 animate-spin text-neutral-500" />}
        </div>
      </section>
            <PersonModal person={person} onClose={() => setPerson(null)} />
    </div>
  );
}
