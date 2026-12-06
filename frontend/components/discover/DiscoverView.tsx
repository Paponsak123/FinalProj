import Link from "next/link";
import { DiscoverData } from "@/types/discover";
import { DiscoverHero } from "./DiscoverHero";
import { PopularGamesSection } from "./PopularGamesSection";
import { CommunitySection } from "./CommunitySection";

interface CurrentUser {
  username: string;
  displayName?: string | null;
}

export function DiscoverView({
  data,
  user,
}: {
  data: DiscoverData;
  user: CurrentUser | null;
}) {
  return (
    <main className="w-full flex-1 bg-neutral-900 text-stone-100">
      <div className="mx-auto w-full max-w-[1440px]">
        <DiscoverHero
          spotlights={data.spotlights?.length ? data.spotlights : data.spotlight ? [data.spotlight] : []}
          user={user}
        />
        <PopularGamesSection games={data.popular_games} />
        <CommunitySection
          reviews={data.community_reviews}
          featuredPlayer={data.featured_player}
        />
      </div>
    </main>
  );
}