import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { FullReviewModal } from "@/components/review/FullReviewModal";
import { ReviewCard } from "@/components/review/ReviewCard";
import { ReviewSidebar } from "@/components/review/ReviewSidebar";
import { ReviewToolbar } from "@/components/review/ReviewToolbar";
import { WriteReviewModal } from "@/components/review/WriteReviewModal";
import { getGame } from "@/lib/api/games";
import { getReview, getReviewOverview, getReviews } from "@/lib/api/reviews";
import { formatNumber } from "@/lib/format";
import {
  fullReviewHref,
  monthAnchor,
  monthLabel,
  parseReviewParam,
  parseReviewQuery,
  parseReviewsWrite,
  reviewsHref,
  reviewsWriteHref,
} from "@/lib/reviews-query";
import type { Review } from "@/types/review";

export const metadata: Metadata = {
  title: "Reviews · Afterplay",
};

export default async function ReviewsPage({ searchParams }: PageProps<"/reviews">) {
  const params = await searchParams;
  const query = parseReviewQuery(params);
  const write = parseReviewsWrite(params); // ?write=new หรือ ?write=appid = เปิด popup เขียนรีวิว
  const openReviewId = parseReviewParam(params); // ?review=id = เปิด popup รีวิวเต็ม

  // 1) ถามก่อนว่ามีรีวิวเดือนไหนบ้าง  2) ดึงรีวิวตั้งแต่เดือนสุดท้ายที่จะแสดง
  const overview = await getReviewOverview(query).catch((error) => {
    console.error(error);
    return null;
  });
  const shownMonths = overview?.months.slice(0, query.months) ?? [];
  const since = shownMonths.at(-1)?.month ?? null;
  const reviews = shownMonths.length
    ? await getReviews(query, since)
        .then((data) => data.reviews)
        .catch(() => [] as Review[])
    : [];

  // จัดรีวิวเข้ากลุ่มตามเดือน ("2026-10")
  const byMonth = new Map<string, Review[]>();
  for (const review of reviews) {
    const month = review.created_at.slice(0, 7);
    byMonth.set(month, [...(byMonth.get(month) ?? []), review]);
  }
  const nextMonth = overview?.months[query.months]; // เดือนถัดไปที่ยังไม่ได้โหลด

  // เกมที่เลือกไว้ (จากตัวกรอง หรือจาก popup เขียนรีวิว)
  const selectedGame = query.game ? await getGame(query.game).catch(() => null) : null;
  const writeGame =
    typeof write === "number"
      ? write === selectedGame?.appid
        ? selectedGame
        : await getGame(write).catch(() => null)
      : null;

  // เกมที่เลือกจาก Game detail แต่ยังไม่มีรีวิว: ใส่ใน dropdown ด้วย จะได้ไม่ขึ้นช่องว่าง
  const gameOptions = overview?.games ?? [];
  if (selectedGame && !gameOptions.some((g) => g.appid === selectedGame.appid)) {
    gameOptions.push({ appid: selectedGame.appid, name: selectedGame.name, count: 0 });
  }

  // รีวิวที่จะเปิดใน popup (หาไม่เจอ = ไม่เปิด)
  const openReview = openReviewId ? await getReview(openReviewId).catch(() => null) : null;

  const hasFilters = Boolean(query.game || query.rating || query.year);

  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 pb-10 md:px-[72px]">
      {/* หัวข้อหน้า */}
      <header className="flex max-w-[940px] flex-col gap-3.5 pt-12 pb-9">
        <p className="text-[11px] font-semibold text-accent uppercase">From the community</p>
        <h1 className="font-display text-4xl leading-[1.08] font-bold md:text-[52px]">
          Every player has a story.
        </h1>
        <p className="text-[15px] leading-relaxed text-text-muted">
          The reviews that started a conversation. Every game, every rating, real people who played.
        </p>
      </header>

      {!overview ? (
        <p className="rounded-card border border-border bg-surface p-6 text-sm text-text-muted">
          Couldn’t load reviews right now. Please try again in a moment.
        </p>
      ) : (
        <div className="flex flex-col gap-8">
          <ReviewToolbar query={query} options={{ games: gameOptions, years: overview.years }} />

          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
            <section className="flex min-w-0 flex-1 flex-col gap-10">
              {shownMonths.length === 0 ? (
                <div className="flex flex-col items-start gap-3 rounded-card border border-border bg-surface p-6">
                  <p className="text-sm">
                    {hasFilters
                      ? "No reviews match these filters yet."
                      : "No reviews yet. Be the first to share your story."}
                  </p>
                  <div className="flex gap-4 text-xs">
                    <Link href={reviewsWriteHref(query)} scroll={false} className="text-accent hover:underline">
                      Write a review
                    </Link>
                    {hasFilters && (
                      <Link href="/reviews" className="text-text-muted hover:text-text">
                        Clear filters
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                shownMonths.map((m) => (
                  <section
                    key={m.month}
                    id={monthAnchor(m.month)}
                    className="flex scroll-mt-6 flex-col gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <h2 className="font-display text-2xl whitespace-nowrap">{monthLabel(m.month)}</h2>
                      <span className="h-px flex-1 bg-border" />
                      <span className="text-[10px] whitespace-nowrap text-text-subtle">
                        {formatNumber(m.count)} review{m.count === 1 ? "" : "s"}
                      </span>
                    </div>
                    {(byMonth.get(m.month) ?? []).map((review) => (
                      <ReviewCard key={review.id} review={review} href={fullReviewHref(query, review.id)} />
                    ))}
                  </section>
                ))
              )}

              {nextMonth && (
                <Link
                  href={reviewsHref(query, { months: query.months + 1 })}
                  scroll={false}
                  className="flex h-11 items-center gap-2 self-center rounded-sm border border-border px-4 text-xs hover:border-accent"
                >
                  Load {monthLabel(nextMonth.month)} <ArrowDown className="size-3.5" />
                </Link>
              )}
            </section>

            <ReviewSidebar query={query} months={overview.months} trending={overview.trending} />
          </div>
        </div>
      )}

      {openReview && (
        <FullReviewModal
          key={openReview.id}
          review={openReview}
          closeHref={reviewsHref(query)}
          editHref={reviewsWriteHref(query, openReview.appid)}
        />
      )}

      {write && (
        <WriteReviewModal
          initialGame={write === "new" ? null : writeGame}
          closeHref={reviewsHref(query)}
        />
      )}
    </main>
  );
}
