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

        {/* Footer */}
        <footer className="border-t border-gray-800/60 px-6 py-8 md:px-16">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-block h-4 w-3.5 border-[3px] border-lime-300" />
                <span className="font-['Space_Grotesk'] text-2xl font-bold text-stone-100">
                  afterplay
                </span>
              </div>
              <p className="text-[10px] text-zinc-500">
                © 2026 Afterplay. Made for the players.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
              <Link href="/about" className="hover:text-stone-100">
                About
              </Link>
              <Link href="/guidelines" className="hover:text-stone-100">
                Community guidelines
              </Link>
              <Link href="/privacy" className="hover:text-stone-100">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-stone-100">
                Terms
              </Link>
            </div>

            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-zinc-400 hover:text-stone-100"
            >
              Find us on Discord ↗
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}