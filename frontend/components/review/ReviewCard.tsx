import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart, MessageCircle, Star } from "lucide-react";
import { VerifiedBadge } from "@/components/review/VerifiedBadge";
import { formatCompact } from "@/lib/format";
import type { Review } from "@/types/review";

// "2026-10-18T..." -> "18 Oct"
function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// ดาว 1–5 แบบแสดงผลอย่างเดียว
function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex shrink-0 items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={n <= rating ? "size-3.5 fill-accent text-accent" : "size-3.5 text-accent"}
        />
      ))}
    </div>
  );
}

// การ์ดรีวิว 1 อัน ในหน้า /reviews  (href = ลิงก์เปิด popup รีวิวเต็ม)
export function ReviewCard({ review, href }: { review: Review; href: string }) {
  const name = review.display_name || review.username;

  return (
    <article className="flex gap-5 rounded-card border border-border bg-surface p-5">
      {/* ปกเกม */}
      <div className="relative hidden h-[120px] w-[84px] shrink-0 overflow-hidden rounded-sm bg-[#111415] sm:block">
        {review.game_cover_url && (
          <Image src={review.game_cover_url} alt="" fill sizes="84px" className="object-cover" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        {/* คนเขียน + ชั่วโมงเล่น + วันที่ */}
        <div className="flex items-center justify-between gap-3 text-[10px] text-text-subtle">
          <div className="flex min-w-0 items-center gap-2">
            {review.avatar_url ? (
              <Image
                src={review.avatar_url}
                alt=""
                width={20}
                height={20}
                className="size-5 rounded-full object-cover"
              />
            ) : (
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[8px] font-semibold text-accent uppercase">
                {review.username.slice(0, 2)}
              </span>
            )}
            <span className="truncate text-[11px] font-semibold text-text">{name}</span>
            <span>reviewed</span>
            {review.hours_played !== null && (
              <span className="shrink-0">• {review.hours_played.toLocaleString("en-US")} hrs</span>
            )}
            {review.is_verified && <VerifiedBadge />}
          </div>
          <time dateTime={review.created_at} className="shrink-0">
            {shortDate(review.created_at)}
          </time>
        </div>

        {/* ชื่อเกม + ดาว */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-tight">
            {review.game_name}
            {review.game_release_year && (
              <span className="ml-2 align-middle font-sans text-[10px] text-text-subtle">
                {review.game_release_year}
              </span>
            )}
          </h3>
          <Stars rating={review.rating} />
        </div>

        {/* ข้อความรีวิว (มีสปอยล์ = ซ่อนไว้ กดเพื่อดู) */}
        {review.is_spoiler ? (
          <details className="text-[13px] leading-relaxed text-text-muted">
            <summary className="cursor-pointer text-xs text-accent">
              Contains spoilers — tap to reveal
            </summary>
            <p className="mt-1.5 line-clamp-4 whitespace-pre-line">{review.body}</p>
          </details>
        ) : (
          <p className="line-clamp-2 text-[13px] leading-relaxed whitespace-pre-line text-text-muted">
            {review.body}
          </p>
        )}

        {/* like + คอมเมนต์ */}
        <div className="flex items-center gap-4 text-[11px] text-text-muted">
          <span className="flex items-center gap-1" aria-label={`${review.like_count} likes`}>
            <Heart className="size-3.5" /> {formatCompact(review.like_count)}
          </span>
          <span className="flex items-center gap-1" aria-label={`${review.comment_count} comments`}>
            <MessageCircle className="size-3.5" /> {formatCompact(review.comment_count)}
          </span>
          <Link href={href} scroll={false} className="flex items-center gap-1 text-text hover:text-accent">
            Read full review <ArrowUpRight className="size-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}
