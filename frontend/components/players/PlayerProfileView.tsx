"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { PlayerProfile, PlayerReview } from "@/types/player";
import type { Review } from "@/types/review";
import { ProfileHero } from "./ProfileHero";
import { TopFavoritesSection } from "./TopFavoritesSection";
import { RecentlyPlayedSection } from "./RecentlyPlayedSection";
import { RecentReviewsSection } from "./RecentReviewsSection";
import { FullReviewModal } from "@/components/review/FullReviewModal";
import { WriteReviewModal, type ReviewGame } from "@/components/review/WriteReviewModal";

export type TabType = "overview" | "games" | "reviews" | "wishlist";

function toFriendReview(r: PlayerReview): Review {
  return {
    id: Number(r.id),
    user_id: r.user_id,
    appid: r.appid,
    rating: r.rating,
    body: r.content,
    hours_played: r.hours_played,
    is_spoiler: r.is_spoiler,
    is_verified: r.is_verified,
    created_at: r.created_at,
    updated_at: r.updated_at ?? r.created_at,
    like_count: r.like_count,
    comment_count: r.comment_count,
    username: r.user,
    display_name: r.display_name,
    avatar_url: r.avatar,
    game_name: r.game,
    game_cover_url: r.cover,
    game_release_year: r.year,
  };
}

function toReviewGame(r: PlayerReview): ReviewGame {
  return {
    appid: r.appid,
    name: r.game,
    cover_url: r.cover,
    release_year: r.year,
    genres: r.genres ?? [],
  };
}

export function PlayerProfileView({
  profile,
  accessToken,
  initialTab = "overview",
  activeReview = null,
  editingReview = null,
}: {
  profile: PlayerProfile;
  accessToken: string | null;
  initialTab?: TabType;
  activeReview?: PlayerReview | null;
  editingReview?: PlayerReview | null;
}) {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const closeHref =
    activeTab === "overview"
      ? `/players/${profile.username}`
      : `/players/${profile.username}?tab=${activeTab}`;

  const getEditHref = (reviewId: number) =>
    activeTab === "overview"
      ? `/players/${profile.username}?edit=${reviewId}`
      : `/players/${profile.username}?tab=${activeTab}&edit=${reviewId}`;

  return (
    <main className="w-full flex-1 bg-neutral-900 text-stone-100">
      <div className="mx-auto w-full max-w-[1440px]">
        <ProfileHero profile={profile} accessToken={accessToken} />

        {/* Sub-Navigation Tabs */}
        <nav className="flex h-14 items-center gap-8 overflow-x-auto border-b border-gray-800 px-6 md:px-16">
          {(["overview", "games", "reviews", "wishlist"] as TabType[]).map(
            (tab) => (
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
                  <span className="text-zinc-500">
                    {profile.stats.games_played}
                  </span>
                )}
                {tab === "reviews" && (
                  <span className="text-zinc-500">{profile.stats.reviews}</span>
                )}
                {activeTab === tab && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-lime-300" />
                )}
              </button>
            )
          )}

          {/* แสดงแท็บ Settings เฉพาะเจ้าของโปรไฟล์ */}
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
                accessToken={accessToken}
              />
              <RecentlyPlayedSection
                username={profile.username}
                totalGamesCount={profile.stats.games_played}
                recentTwoWeeksHours={profile.recent_two_weeks_hours}
                games={profile.recently_played}
                hasSteam={Boolean(profile.steam_id)}
                isOwner={profile.is_owner}
                mode="overview"
              />
              <RecentReviewsSection
                username={profile.username}
                totalReviewsCount={profile.stats.reviews}
                reviews={profile.recent_reviews}
                mode="overview"
                onViewAll={() => setActiveTab("reviews")}
              />
            </>
          )}

          {activeTab === "games" && (
            <RecentlyPlayedSection
              username={profile.username}
              totalGamesCount={profile.stats.games_played}
              recentTwoWeeksHours={profile.recent_two_weeks_hours}
              games={profile.games ?? profile.recently_played}
              hasSteam={Boolean(profile.steam_id)}
              isOwner={profile.is_owner}
              mode="all"
            />
          )}

          {activeTab === "reviews" && (
            <RecentReviewsSection
              username={profile.username}
              totalReviewsCount={profile.stats.reviews}
              reviews={profile.recent_reviews}
              mode="all"
            />
          )}

          {activeTab === "wishlist" && (
            <div className="rounded-[10px] border border-gray-800 bg-zinc-900 p-8 text-center text-xs text-zinc-400">
              ยังไม่มีรายการเกมใน Wishlist
            </div>
          )}
        </div>
      </div>

      {/* Popup อ่านรีวิวเต็มของเพื่อน */}
      {activeReview && (
        <FullReviewModal
          review={toFriendReview(activeReview)}
          closeHref={closeHref}
          editHref={getEditHref(Number(activeReview.id))}
        />
      )}

      {/* Popup แก้ไขรีวิวของเพื่อน */}
      {editingReview && (
        <WriteReviewModal
          initialGame={toReviewGame(editingReview)}
          closeHref={closeHref}
        />
      )}
    </main>
  );
}