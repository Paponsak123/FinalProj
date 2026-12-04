import Image from "next/image";
import Link from "next/link";
import { Gamepad2, Plus } from "lucide-react";
import { formatCompact } from "@/lib/format";
import type { GamePeriod, GameSummary } from "@/types/game";

type GameCardProps = {
  game: GameSummary;
  rank: number;
  period: GamePeriod;
  // ลิงก์เปิด popup Game detail ของเกมนี้
  href: string;
  // ลิงก์เปิด popup Write a review ของเกมนี้ (ปุ่ม +)
  writeHref: string;
};

// ข้อความใต้การ์ด: จำนวนคนเล่นตามช่วงเวลาที่เลือก
function activityText(players: number, period: GamePeriod) {
  if (period === "all") {
    return players > 0 ? `${formatCompact(players)} players all time` : "No players yet";
  }
  return players > 0
    ? `${formatCompact(players)} played in the last 2 weeks`
    : "No plays in the last 2 weeks";
}

export function GameCard({ game, rank, period, href, writeHref }: GameCardProps) {
  const meta = [game.release_year, game.genres[0]].filter(Boolean).join(" · ");

  return (
    <article className="flex min-w-0 flex-col gap-3">
      {/* ปกเกม + อันดับ + ปุ่ม + */}
      <div className="relative aspect-[242/300] overflow-hidden rounded-sm border border-white/9 bg-surface">
        {game.cover_url ? (
          <Image
            src={game.cover_url}
            alt={game.name}
            fill
            sizes="(min-width: 1280px) 242px, (min-width: 768px) 30vw, 50vw"
            className="object-cover"
          />
        ) : game.header_url ? (
          // ไม่มีปกแนวตั้ง: ใช้รูปแนวนอนวางกลางการ์ด
          <Image
            src={game.header_url}
            alt={game.name}
            fill
            sizes="(min-width: 1280px) 242px, (min-width: 768px) 30vw, 50vw"
            className="object-contain"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center font-display text-xl font-bold">
            {game.name}
          </div>
        )}

        {/* กดที่ปก = เปิด popup (ลิงก์คลุมทั้งปก อยู่ใต้ป้ายอันดับและปุ่ม +) */}
        <Link
          href={href}
          scroll={false}
          aria-label={`View details for ${game.name}`}
          className="absolute inset-0"
        />

        <span className="pointer-events-none absolute top-2.5 left-2.5 flex h-7 w-[34px] items-center justify-center rounded-sm bg-bg/86 text-xs font-semibold text-accent">
          {String(rank).padStart(2, "0")}
        </span>

        {/* ปุ่ม + = เปิด popup Write a review ของเกมนี้ */}
        <Link
          href={writeHref}
          scroll={false}
          aria-label={`Review ${game.name}`}
          className="absolute top-2.5 right-2.5 flex size-7 items-center justify-center rounded-sm border border-border bg-bg/86 hover:border-accent"
        >
          <Plus className="size-4" />
        </Link>
      </div>

      <h3 className="truncate text-[13px] font-semibold" title={game.name}>
        <Link href={href} scroll={false} className="hover:text-accent">
          {game.name}
        </Link>
      </h3>

      <div className="flex items-start justify-between gap-2 text-[11px]">
        <span className="truncate text-text-muted">{meta}</span>
        {game.avg_rating !== null ? (
          <span className="shrink-0 font-semibold text-accent">★ {game.avg_rating.toFixed(1)}</span>
        ) : (
          <span className="shrink-0 text-text-subtle">★ –</span>
        )}
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-text-subtle">
        <Gamepad2 className="size-[13px] shrink-0" />
        <span className="truncate">{activityText(game.players, period)}</span>
      </div>
    </article>
  );
}
