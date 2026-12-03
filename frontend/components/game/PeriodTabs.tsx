import Link from "next/link";
import { PERIOD_OPTIONS, SORT_OPTIONS, gamesHref } from "@/lib/games-query";
import { formatNumber } from "@/lib/format";
import type { GameQuery } from "@/types/game";

// แท็บช่วงเวลา (นับคนเล่น) + จำนวนเกมที่เจอ
export function PeriodTabs({ query, total }: { query: GameQuery; total: number }) {
  const ranking = SORT_OPTIONS.find((o) => o.value === query.sort)?.ranking;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav className="flex gap-[22px] text-xs">
        {PERIOD_OPTIONS.map((option) => {
          const active = query.period === option.value;
          return (
            <Link
              key={option.value}
              href={gamesHref(query, { period: option.value, page: 1 })}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={active ? "font-semibold text-accent" : "text-text-muted hover:text-text"}
            >
              {option.label}
            </Link>
          );
        })}
      </nav>

      <p className="text-[11px] text-text-subtle">
        {formatNumber(total)} {total === 1 ? "game" : "games"} · {ranking}
      </p>
    </div>
  );
}
