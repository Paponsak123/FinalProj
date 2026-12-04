import type { Metadata } from "next";
import Link from "next/link";
import { GameCard } from "@/components/game/GameCard";
import { GameDetailModal } from "@/components/game/GameDetailModal";
import { GameFilters } from "@/components/game/GameFilters";
import { GameSearchSort } from "@/components/game/GameSearchSort";
import { Pagination } from "@/components/game/Pagination";
import { PeriodTabs } from "@/components/game/PeriodTabs";
import { WriteReviewModal } from "@/components/review/WriteReviewModal";
import { getGame, getGameFilterOptions, getGames } from "@/lib/api/games";
import {
  gameDetailHref,
  gamesHref,
  parseGameParam,
  parseGameQuery,
  parseWriteParam,
  writeReviewHref,
} from "@/lib/games-query";

export const metadata: Metadata = {
  title: "Games · Afterplay",
};

export default async function GamesPage({ searchParams }: PageProps<"/games">) {
  const params = await searchParams;
  const query = parseGameQuery(params);
  const openAppid = parseGameParam(params); // ?game=123 = เปิด popup ของเกมนี้
  const writeAppid = parseWriteParam(params); // ?write=123 = เปิด popup เขียนรีวิวเกมนี้

  // ดึงรายการเกมและตัวเลือกตัวกรองจาก backend พร้อมกัน
  const result = await Promise.all([getGames(query), getGameFilterOptions()]).catch((error) => {
    console.error(error);
    return null;
  });

  // ข้อมูลเกมที่จะแสดงใน popup (หาไม่เจอ = ไม่เปิด popup)
  const openGame = openAppid ? await getGame(openAppid).catch(() => null) : null;
  const writeGame = writeAppid ? await getGame(writeAppid).catch(() => null) : null;

  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 pb-10 md:px-[72px]">
      {/* หัวข้อหน้า */}
      <header className="flex max-w-[940px] flex-col gap-3.5 pt-12 pb-9">
        <p className="text-[11px] font-semibold text-accent uppercase">Find your next obsession</p>
        <h1 className="font-display text-4xl leading-[1.08] font-bold md:text-[52px]">
          Goodbye, endless scrolling.
        </h1>
        <p className="text-[15px] leading-relaxed text-text-muted">
          Discover what the community is playing. Find the next game you won’t stop thinking about.
        </p>
      </header>

      {!result ? (
        <p className="rounded-card border border-border bg-surface p-6 text-sm text-text-muted">
          Couldn’t load games right now. Please try again in a moment.
        </p>
      ) : (
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <GameFilters query={query} options={result[1]} />

          <section className="flex min-w-0 flex-1 flex-col gap-6">
            <GameSearchSort query={query} />
            <PeriodTabs query={query} total={result[0].total} />

            {result[0].games.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-4">
                  {result[0].games.map((game, i) => (
                    <GameCard
                      key={game.appid}
                      game={game}
                      rank={(result[0].page - 1) * result[0].pageSize + i + 1}
                      period={query.period}
                      href={gameDetailHref(query, game.appid)}
                      writeHref={writeReviewHref(query, game.appid)}
                    />
                  ))}
                </div>
                <Pagination query={query} data={result[0]} />
              </>
            ) : (
              <div className="flex flex-col items-start gap-3 rounded-card border border-border bg-surface p-6">
                <p className="text-sm">No games match these filters.</p>
                <Link href="/games" className="text-xs text-accent hover:underline">
                  Clear search and filters
                </Link>
              </div>
            )}
          </section>
        </div>
      )}

      {openGame && (
        <GameDetailModal
          game={openGame}
          closeHref={gamesHref(query)}
          writeHref={writeReviewHref(query, openGame.appid)}
        />
      )}

      {writeGame && <WriteReviewModal initialGame={writeGame} closeHref={gamesHref(query)} />}
    </main>
  );
}
