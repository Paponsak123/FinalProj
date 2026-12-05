import Link from "next/link";
import { PlayerReview } from "@/types/player";

export function RecentReviewsSection({
  username,
  totalReviewsCount,
  reviews,
}: {
  username: string;
  totalReviewsCount: number;
  reviews: PlayerReview[];
}) {
  const renderStars = (rating: number) =>
    "★".repeat(rating) + "☆".repeat(5 - rating);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-semibold tracking-wider text-lime-300">
            THOUGHTS AFTER THE CREDITS
          </span>
          <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-stone-100">
            Recent reviews
          </h2>
        </div>

        <Link
          href={`/players/${username}/reviews`}
          className="inline-flex items-center gap-2 pb-1 text-xs text-zinc-400 transition hover:text-stone-100"
        >
          <span>All {totalReviewsCount} reviews</span>
          <span className="text-lime-300">→</span>
        </Link>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-[10px] border border-gray-800 bg-zinc-900 p-6 text-xs text-zinc-400">
          ยังไม่ได้เขียนรีวิวเกม
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col gap-5 rounded-[10px] border border-gray-800 bg-zinc-900 p-5 sm:flex-row sm:items-start"
            >
              <Link
                href={`/games/${review.appid}`}
                className="relative h-40 w-28 shrink-0 overflow-hidden rounded-[5px] border border-white/10"
              >
                <img
                  src={review.cover || "https://placehold.co/108x154"}
                  alt={review.game}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/90" />
                <div className="absolute inset-x-2 bottom-2.5 text-center font-['Space_Grotesk'] text-sm font-bold uppercase leading-4 text-stone-100">
                  {review.cover_text}
                </div>
              </Link>

              <div className="flex flex-1 flex-col gap-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={review.avatar || "https://placehold.co/25x25"}
                      alt={review.user}
                      className="h-6 w-6 rounded-full"
                    />
                    <span className="font-semibold text-stone-100">
                      {review.user}
                    </span>
                    {review.hours_played !== null && (
                      <span className="text-zinc-500">
                        reviewed · {review.hours_played} hrs
                      </span>
                    )}
                    {review.is_verified && (
                      <span className="rounded bg-lime-300/10 px-1.5 py-0.5 text-[10px] text-lime-300">
                        ✓ Verified
                      </span>
                    )}
                  </div>
                  <span className="text-zinc-500">{review.date}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-baseline gap-2.5">
                    <h3 className="font-['Space_Grotesk'] text-lg font-medium text-stone-100">
                      {review.game}
                    </h3>
                    <span className="text-xs text-zinc-500">
                      {review.year ?? ""}
                    </span>
                  </div>
                  <span className="text-base text-lime-300">
                    {renderStars(review.rating)}
                  </span>
                </div>

                <p className="text-xs leading-6 text-zinc-400">
                  {review.content}
                </p>

                <div className="flex items-center gap-4 text-xs">
                  <span className="text-zinc-400">♥ {review.like_count}</span>
                  <span className="text-zinc-400">💬 {review.comment_count}</span>
                  <Link
                    href={`/reviews/${review.id}`}
                    className="text-stone-100 transition hover:text-lime-300"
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