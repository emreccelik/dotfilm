import ExploreView from "@/components/explore-view";

const SORTS = ["popularity.desc", "vote_average.desc", "date.desc", "date.asc", "airing.desc"];

export default async function KesfetPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; genre?: string; q?: string; lock?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const type = sp.type === "tv" || sp.type === "person" || sp.type === "director" ? sp.type : "movie";
  const lock = sp.lock === "1" && (type === "movie" || type === "tv");
  const sort = SORTS.includes(sp.sort ?? "") ? sp.sort : undefined;
  return (
    <ExploreView
      key={`${type}-${sp.genre ?? ""}-${sp.q ?? ""}-${sort ?? ""}-${lock}`}
      initialType={type}
      initialGenre={sp.genre}
      initialQuery={sp.q}
      initialSort={sort}
      lockType={lock}
    />
  );
}