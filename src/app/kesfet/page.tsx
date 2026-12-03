import ExploreView from "@/components/explore-view";

export default async function KesfetPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; genre?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const type = sp.type === "tv" || sp.type === "person" ? sp.type : "movie";
  return (
    <ExploreView
      key={`${type}-${sp.genre ?? ""}-${sp.q ?? ""}`}
      initialType={type}
      initialGenre={sp.genre}
      initialQuery={sp.q}
    />
  );
}
