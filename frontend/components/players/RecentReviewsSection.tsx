"use client";

import Link from "next/link";
import { PlayerReview } from "@/types/player";

interface RecentReviewsSectionProps {
  username: string;
  totalReviewsCount: number;
  reviews: PlayerReview[];
  mode?: "overview" | "all";
  onViewAll?: () => void;
}

export function RecentReviewsSection({
  username,
  totalReviewsCount,
  reviews,
  mode = "overview",
  onViewAll,
}: RecentReviewsSectionProps) {
  const isOverview = mode === "overview";
  const displayedReviews = isOverview ? reviews.slice(0, 1) : reviews;

  const getReviewHref = (reviewId: number) =>
    isOverview
      ? `/players/${username}?review=${reviewId}`
      : `/players/${username}?tab=reviews&review=${reviewId}`;

  return (
    <section className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold tracking-wider text-lime-300">
            {isOverview ? "RECENT REVIEWS" : "PLAYER REVIEWS"}
          </span>
          <h2 className="font-['Space_Grotesk'] text-2xl font-bold text-stone-100">
            {isOverview
              ? "Latest review"
              : `All reviews (${totalReviewsCount})`}
          </h2>
        </div>

        {/* โชว์ปุ่ม All X reviews → เฉพาะหน้า Overview */}
        {isOverview && totalReviewsCount > 0 && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-medium text-zinc-400 transition hover:text-lime-300"
          >
            All {totalReviewsCount} reviews →
          </button>
        )}
      </div>

      {/* Review List */}
      {displayedReviews.length === 0 ? (
        <div className="rounded-[10px] border border-gray-800 bg-zinc-900 p-8 text-center text-xs text-zinc-400">
          ยังไม่มีรีวิวเกม
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {displayedReviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col gap-4 rounded-[10px] border border-gray-800 bg-zinc-900 p-5 sm:flex-row"
            >
              {/* Game Cover */}
              <div className="h-28 w-20 shrink-0 overflow-hidden rounded-[6px] border border-white/10 bg-neutral-800">
                <img
                  src={review.cover || "https://placehold.co/120x180"}
                  alt={review.game}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Review Content */}
              <div className="flex flex-1 flex-col justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-['Space_Grotesk'] text-base font-bold text-stone-100">
                        {review.game}
                      </h3>
                      {review.year && (
                        <span className="text-xs text-zinc-500">
                          {review.year}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-semibold text-lime-300">
                        {"★".repeat(review.rating)}
                        <span className="text-zinc-600">
                          {"★".repeat(Math.max(0, 5 - review.rating))}
                        </span>
                      </span>
                      <span className="text-zinc-500">{review.date}</span>
                    </div>
                  </div>

                  {/* Playtime & Verified */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {review.hours_played !== null && (
                      <span className="text-zinc-400">
                        {review.hours_played} hrs played
                      </span>
                    )}
                    {review.is_verified && (
                      <span className="rounded bg-lime-300/15 px-2 py-0.5 font-medium text-lime-300">
                        ✓ Verified Steam playtime
                      </span>
                    )}
                    {review.is_spoiler && (
                      <span className="rounded bg-amber-500/15 px-2 py-0.5 font-medium text-amber-300">
                        Spoiler
                      </span>
                    )}
                  </div>

                  {/* Body Preview */}
                  <p className="line-clamp-3 text-xs leading-6 text-zinc-300">
                    {review.content}
                  </p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-gray-800/80 pt-3 text-xs">
                  <div className="flex items-center gap-4 text-zinc-400">
                    <span>♥ {review.like_count}</span>
                    <span>💬 {review.comment_count}</span>
                  </div>

                  <Link
                    href={getReviewHref(review.id)}
                    scroll={false}
                    className="font-semibold text-stone-100 transition hover:text-lime-300"
                  >
                    Read full review ↗
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}