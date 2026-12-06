"use client";

import Link from "next/link";
import { RecentlyPlayedGame } from "@/types/player";

interface RecentlyPlayedSectionProps {
  username: string;
  totalGamesCount: number;
  recentTwoWeeksHours: string;
  games: RecentlyPlayedGame[];
  hasSteam: boolean;
  isOwner?: boolean;
  mode?: "overview" | "all";
}

export function RecentlyPlayedSection({
  username,
  totalGamesCount,
  recentTwoWeeksHours,
  games,
  hasSteam,
  isOwner = false,
  mode = "overview",
}: RecentlyPlayedSectionProps) {
  const isOverview = mode === "overview";
  const displayedGames = isOverview ? games.slice(0, 6) : games;

  // กดการ์ด = เปิด popup Game detail บนหน้าโปรไฟล์ (?game=appid) อยู่แท็บเดิม
  const gameHref = (appid: number) =>
    `/players/${username}?${isOverview ? "" : "tab=games&"}game=${appid}`;
  const cardClass =
    "group flex items-center gap-4 rounded-[10px] border border-gray-800 bg-zinc-900 p-3.5 transition";

  return (
    <section className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-semibold tracking-wider text-lime-300">
          {isOverview ? "RECENTLY PLAYED" : "PLAYER GAMES"}
        </span>
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="font-['Space_Grotesk'] text-2xl font-bold text-stone-100">
            {isOverview
              ? "Recent activity"
              : `All games (${totalGamesCount})`}
          </h2>
          {hasSteam && (
            <span className="text-xs text-zinc-500">
              {recentTwoWeeksHours} past 2 weeks
            </span>
          )}
        </div>
      </div>

      {/* กรณียังไม่ได้เชื่อม Steam (แยกข้อความระหว่างเจ้าของโปรไฟล์กับคนอื่น) */}
      {!hasSteam ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-[10px] border border-gray-800 bg-zinc-900 p-10 text-center">
          <p className="text-xs font-medium text-zinc-400">
            {isOwner
              ? "เชื่อม Steam เพื่อดูข้อมูลส่วนนี้"
              : "ผู้เล่นนี้ยังไม่ได้เชื่อมต่อบัญชี Steam"}
          </p>
          {isOwner && (
            <Link
              href="/settings"
              className="inline-flex h-9 items-center rounded-[5px] bg-lime-300 px-4 text-xs font-semibold text-stone-900 transition hover:bg-lime-200"
            >
              ไปหน้า Settings เพื่อเชื่อม Steam
            </Link>
          )}
        </div>
      ) : displayedGames.length === 0 ? (
        <div className="rounded-[10px] border border-gray-800 bg-zinc-900 p-8 text-center text-xs text-zinc-400">
          {isOverview
            ? "ยังไม่มีประวัติการเล่นเกมล่าสุด"
            : "ยังไม่มีข้อมูลเกมในคลัง Steam"}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedGames.map((game) => (
            <GameCardLink
              key={game.appid}
              href={game.in_catalog === false ? null : gameHref(game.appid)}
              className={cardClass}
            >
              {/* Cover */}
              <div className="h-20 w-14 shrink-0 overflow-hidden rounded-[6px] border border-white/10 bg-neutral-800">
                <img
                  src={game.image || "https://placehold.co/96x136"}
                  alt={game.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>

              {/* Info */}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <h3 className="truncate font-['Space_Grotesk'] text-sm font-bold text-stone-100 transition group-hover:text-lime-300">
                  {game.title}
                </h3>

                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1.5 font-medium ${
                      game.is_active ? "text-lime-300" : "text-zinc-400"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        game.is_active ? "bg-lime-300" : "bg-zinc-600"
                      }`}
                    />
                    {game.status}
                  </span>

                  {game.last_played && (
                    <span className="text-zinc-500">· {game.last_played}</span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>{game.total_hours} hrs total</span>
                  {game.rating !== null && (
                    <span className="font-medium text-lime-300">
                      ★ {game.rating}
                    </span>
                  )}
                </div>
              </div>
            </GameCardLink>
          ))}
        </div>
      )}
    </section>
  );
}

// เกมที่ไม่มีในตาราง games (เช่นเกมใน Steam ที่เรายังไม่ได้ seed) ไม่มีข้อมูลให้เปิด popup
function GameCardLink({
  href,
  className,
  children,
}: {
  href: string | null;
  className: string;
  children: React.ReactNode;
}) {
  if (!href) return <div className={className}>{children}</div>;
  return (
    <Link href={href} scroll={false} className={`${className} hover:border-zinc-600`}>
      {children}
    </Link>
  );
}
