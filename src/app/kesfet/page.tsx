import ExploreView from "@/components/explore-view";

export default async function KesfetPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; genre?: string; q?: string; lock?: string }>;
}) {
  const sp = await searchParams;
  const type = sp.type === "tv" || sp.type === "person" ? sp.type : "movie";
  const lock = sp.lock === "1" && type !== "person";
  return (
    <ExploreView
      key={`${type}-${sp.genre ?? ""}-${sp.q ?? ""}-${lock}`}
      initialType={type}
      initialGenre={sp.genre}
      initialQuery={sp.q}
      lockType={lock}
    />
  );
}