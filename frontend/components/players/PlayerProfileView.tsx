"use client";

import { useState } from "react";
import Link from "next/link";
import { PlayerProfile } from "@/types/player";
import { ProfileHero } from "./ProfileHero";
import { TopFavoritesSection } from "./TopFavoritesSection";
import { RecentlyPlayedSection } from "./RecentlyPlayedSection";
import { RecentReviewsSection } from "./RecentReviewsSection";

type TabType = "overview" | "games" | "reviews";

export function PlayerProfileView({ profile }: { profile: PlayerProfile }) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  return (
    <main className="w-full flex-1 bg-neutral-900 text-stone-100">
      <div className="mx-auto w-full max-w-[1440px]">
        <ProfileHero profile={profile} />

        {/* Sub-Navigation Tabs */}
        <nav className="flex h-14 items-center gap-8 overflow-x-auto border-b border-gray-800 px-6 md:px-16">
          {(["overview", "games", "reviews"] as TabType[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`relative flex h-full shrink-0 items-center gap-1.5 text-xs capitalize transition ${
                activeTab === tab
                  ? "font-semibold text-stone-100"
                  : "font-medium text-zinc-400 hover:text-stone-100"
              }`}
            >
              <span>{tab}</span>
              {tab === "games" && (
                <span className="text-zinc-500">{profile.stats.games_played}</span>
              )}
              {tab === "reviews" && (
                <span className="text-zinc-500">{profile.stats.reviews}</span>
              )}
              {activeTab === tab && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-lime-300" />
              )}
            </button>
          ))}

          {profile.is_owner && (
            <Link
              href="/settings"
              className="flex h-full shrink-0 items-center text-xs font-medium text-zinc-400 transition hover:text-stone-100"
            >
              Settings
            </Link>
          )}
        </nav>

        {/* Main Content */}
        <div className="flex flex-col gap-12 px-6 pt-11 pb-14 md:px-16">
          {activeTab === "overview" && (
            <>
              <TopFavoritesSection
                initialGames={profile.top_favorites}
                isOwner={profile.is_owner}
              />
              <RecentlyPlayedSection
                username={profile.username}
                totalGamesCount={profile.stats.games_played}
                recentTwoWeeksHours={profile.recent_two_weeks_hours}
                games={profile.recently_played}
              />
              <RecentReviewsSection
                username={profile.username}
                totalReviewsCount={profile.stats.reviews}
                reviews={profile.recent_reviews}
              />
            </>
          )}

          {activeTab === "games" && (
            <RecentlyPlayedSection
              username={profile.username}
              totalGamesCount={profile.stats.games_played}
              recentTwoWeeksHours={profile.recent_two_weeks_hours}
              games={profile.recently_played}
            />
          )}

          {activeTab === "reviews" && (
            <RecentReviewsSection
              username={profile.username}
              totalReviewsCount={profile.stats.reviews}
              reviews={profile.recent_reviews}
            />
          )}
        </div>
      </div>
    </main>
  );
}