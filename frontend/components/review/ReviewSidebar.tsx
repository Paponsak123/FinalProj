import Image from "next/image";
import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { formatCompact, formatNumber } from "@/lib/format";
import { monthAnchor, monthLabel, reviewsHref } from "@/lib/reviews-query";
import type { ReviewOverview, ReviewQuery } from "@/types/review";

type Props = {
  query: ReviewQuery;
  months: ReviewOverview["months"];
  trending: ReviewOverview["trending"];
};

// แถบขวาของหน้า /reviews: กระโดดไปเดือน, การ์ดแนวคิด, เกมที่คนพูดถึง
export function ReviewSidebar({ query, months, trending }: Props) {
  return (
    <aside className="flex w-full flex-col gap-6 lg:sticky lg:top-6 lg:w-[328px] lg:shrink-0">
      {/* Jump to a month: เดือนที่ยังไม่ได้โหลด จะโหลดเพิ่มให้ถึงเดือนนั้นก่อน */}
      {months.length > 0 && (
        <section className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6">
          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-semibold text-accent uppercase">The conversation, archived</p>
            <h2 className="font-display text-2xl">Jump to a month</h2>
          </div>
          <ul className="flex max-h-[280px] flex-col overflow-y-auto">
            {months.map((m, i) => (
              <li key={m.month}>
                <Link
                  href={`${reviewsHref(query, { months: Math.max(query.months, i + 1) })}#${monthAnchor(m.month)}`}
                  className={
                    i === 0
                      ? "flex items-center justify-between py-2 text-[13px] font-semibold text-accent"
                      : "flex items-center justify-between py-2 text-[13px] text-text-muted hover:text-text"
                  }
                >
                  {monthLabel(m.month)}
                  <span className="text-[10px] font-normal text-text-subtle">{formatNumber(m.count)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* การ์ดแนวคิดของหน้า */}
      <section className="flex flex-col gap-3 rounded-card border border-[#37452b] bg-[#1c241a] p-6">
        <MessagesSquare className="size-5 text-accent" />
        <h2 className="font-display text-2xl leading-tight">Great reviews don’t all agree.</h2>
        <p className="text-xs leading-relaxed text-text-muted">
          One star or five, every opinion belongs here. Most loved reviews are picked by community
          likes, not their score.
        </p>
      </section>

      {/* เกมที่มีคนรีวิวเยอะสุดใน 30 วันล่าสุด */}
      {trending.length > 0 && (
        <section className="flex flex-col gap-4">
          <p className="text-[10px] font-semibold text-accent uppercase">Games getting people talking</p>
          <ul className="flex flex-col gap-3">
            {trending.map((game) => (
              <li key={game.appid}>
                <Link
                  href={reviewsHref(query, { game: game.appid, months: query.months })}
                  scroll={false}
                  className="flex items-center gap-3 hover:opacity-80"
                >
                  <div className="relative h-[52px] w-[38px] shrink-0 overflow-hidden rounded-sm bg-surface">
                    {game.cover_url && (
                      <Image src={game.cover_url} alt="" fill sizes="38px" className="object-cover" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="truncate text-[13px]">{game.name}</span>
                    <span className="text-[10px] text-text-subtle">
                      {formatCompact(game.review_count)} review{game.review_count === 1 ? "" : "s"} in the
                      last 30 days
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
