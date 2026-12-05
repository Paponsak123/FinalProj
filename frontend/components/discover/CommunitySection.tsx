import Link from "next/link";
import { CommunityReview, FeaturedPlayer } from "@/types/discover";
import { ShelfActionMenu } from "./ShelfActionMenu";

export function CommunitySection({
  reviews,
  featuredPlayer,
}: {
  reviews: CommunityReview[];
  featuredPlayer: FeaturedPlayer | null;
}) {
  const renderStars = (rating: number) =>
    "★".repeat(rating) + "☆".repeat(5 - rating);

  return (
    <section className="flex flex-col gap-6 px-6 pt-2 pb-12 md:px-16">
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold tracking-wider text-lime-300">
            FROM THE COMMUNITY
          </span>
          <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-stone-100">
            Good games start conversations.
          </h2>
        </div>

        <Link
          href="/reviews"
          className="inline-flex items-center gap-2 pb-1 text-xs font-medium text-zinc-400 transition hover:text-stone-100"
        >
          <span>Read more reviews</span>
          <span className="text-lime-300">→</span>
        </Link>
      </div>

      <div className="flex flex-col gap-7 lg:flex-row lg:items-start">
        {/* Reviews List */}
        <div className="flex flex-1 flex-col gap-4">
          {reviews.length === 0 ? (
            <div className="rounded-[10px] border border-gray-800 bg-zinc-900 p-6 text-xs text-zinc-400">
              ยังไม่มีรีวิวจากชุมชน
            </div>
          ) : (
            reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col gap-5 rounded-[10px] border border-gray-800 bg-zinc-900 p-5 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/games?game=${review.appid}`}
                  className="relative h-40 w-28 shrink-0 overflow-hidden rounded-[5px] border border-white/10"
                >
                  <img
                    src={review.cover || "https://placehold.co/108x158"}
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
                    <Link
                      href={`/players/${review.user}`}
                      className="flex items-center gap-2 hover:text-lime-300"
                    >
                      <img
                        src={review.avatar || "https://placehold.co/24x24"}
                        alt={review.user}
                        className="h-6 w-6 rounded-full"
                      />
                      <span className="font-semibold text-stone-100">
                        {review.user}
                      </span>
                      <span className="text-zinc-500">reviewed</span>
                      {review.hours_played !== null && (
                        <span className="text-zinc-500">
                          {review.hours_played} hrs
                        </span>
                      )}
                    </Link>
                    <span className="text-zinc-500">{review.time_ago}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <h3 className="font-['Space_Grotesk'] text-xl font-medium text-stone-100">
                        {review.game}
                      </h3>
                      <span className="text-xs text-zinc-500">
                        {review.year ?? ""}
                      </span>
                    </div>
                    <span className="text-sm text-lime-300">
                      {renderStars(review.rating)}
                    </span>
                  </div>

                  <p className="line-clamp-3 text-xs leading-5 text-zinc-400">
                    {review.content}
                  </p>

                  <div className="flex items-center gap-5 text-xs">
                    <span className="text-zinc-400">♥ {review.likes}</span>
                    <span className="text-zinc-400">💬 {review.comments}</span>
                    <Link
                      href={`/reviews?review=${review.id}`}
                      className="font-medium text-stone-100 hover:text-lime-300"
                    >
                      Read full review ↗
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Featured Player Card */}
        {featuredPlayer && (
          <aside className="flex w-full flex-col gap-5 rounded-[10px] border border-gray-800 bg-zinc-900 p-6 lg:w-96">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold tracking-wider text-lime-300">
                A SHELF SAYS A LOT
              </span>
              <ShelfActionMenu username={featuredPlayer.username} />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={featuredPlayer.avatar || "https://placehold.co/44x44"}
                  alt={featuredPlayer.name}
                  className="h-11 w-11 rounded-full object-cover"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-base font-semibold text-stone-100">
                    {featuredPlayer.name}
                  </span>
                  <span className="text-xs text-zinc-500">
                    @{featuredPlayer.username} · Game journal
                  </span>
                </div>
              </div>
              <Link
                href={`/players/${featuredPlayer.username}`}
                className="inline-flex h-7 items-center rounded-[5px] bg-neutral-800 px-3 text-xs font-semibold text-lime-300 transition hover:bg-neutral-700"
              >
                View shelf →
              </Link>
            </div>

            {featuredPlayer.bio && (
              <p className="text-xs text-zinc-400">{featuredPlayer.bio}</p>
            )}

            <div className="flex items-start gap-7">
              <div className="flex flex-col gap-1">
                <span className="font-['Space_Grotesk'] text-xl text-stone-100">
                  {featuredPlayer.games_played}
                </span>
                <span className="text-[10px] text-zinc-500">games played</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-['Space_Grotesk'] text-xl text-stone-100">
                  {featuredPlayer.reviews_count}
                </span>
                <span className="text-[10px] text-zinc-500">reviews</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-['Space_Grotesk'] text-xl text-stone-100">
                  {featuredPlayer.favorites_count}
                </span>
                <span className="text-[10px] text-zinc-500">favorites</span>
              </div>
            </div>

            {featuredPlayer.favorites.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <span className="text-[10px] font-medium tracking-wider text-zinc-400">
                  ★ FOUR ALL-TIME FAVORITES
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {featuredPlayer.favorites.map((fav) => (
                    <Link
                      key={fav.appid}
                      href={`/games?game=${fav.appid}`}
                      className="h-28 overflow-hidden rounded-[5px] border border-white/10"
                    >
                      <img
                        src={fav.cover_url || "https://placehold.co/87x112"}
                        alt={fav.name}
                        className="h-full w-full object-cover transition hover:scale-105"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-zinc-400">
              Your games. Your taste. Your little corner of the internet.
            </p>
          </aside>
        )}
      </div>
    </section>
  );
}