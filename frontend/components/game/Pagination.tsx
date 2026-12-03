import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { gamesHref } from "@/lib/games-query";
import { formatNumber } from "@/lib/format";
import type { GameList, GameQuery } from "@/types/game";

// เลขหน้าที่จะแสดง เช่น [1, 2, 3, "…", 10] หรือ [1, "…", 4, 5, 6, "…", 10]
function pageNumbers(current: number, last: number): (number | "…")[] {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, "…", last];
  if (current >= last - 2) return [1, "…", last - 3, last - 2, last - 1, last];
  return [1, "…", current - 1, current, current + 1, "…", last];
}

const boxClass = "flex size-[34px] items-center justify-center rounded-sm text-xs font-semibold";
const navClass =
  "flex h-11 items-center gap-4 rounded-sm border border-border bg-surface px-3.5 text-[13px] hover:border-accent";

export function Pagination({ query, data }: { query: GameQuery; data: GameList }) {
  const { page, pageSize, total, totalPages } = data;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-[30px]">
      <p className="text-xs text-text-subtle">
        Showing {formatNumber(from)}–{formatNumber(to)} of {formatNumber(total)} games
      </p>

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-2">
          {page > 1 && (
            <Link href={gamesHref(query, { page: page - 1 })} className={navClass}>
              <ArrowLeft className="size-3.5" />
              Prev
            </Link>
          )}

          {pageNumbers(page, totalPages).map((n, i) =>
            n === "…" ? (
              <span key={`gap-${i}`} className={`${boxClass} bg-surface text-text-muted`}>
                …
              </span>
            ) : (
              <Link
                key={n}
                href={gamesHref(query, { page: n })}
                aria-current={n === page ? "page" : undefined}
                className={
                  n === page
                    ? `${boxClass} bg-accent text-on-accent`
                    : `${boxClass} bg-surface text-text-muted hover:text-text`
                }
              >
                {n}
              </Link>
            ),
          )}

          {page < totalPages && (
            <Link href={gamesHref(query, { page: page + 1 })} className={navClass}>
              Next
              <ArrowRight className="size-3.5" />
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
