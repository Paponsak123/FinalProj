"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flame, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { DEFAULT_MONTHS, REVIEW_TABS, reviewsHref, reviewsWriteHref } from "@/lib/reviews-query";
import type { ReviewOverview, ReviewQuery } from "@/types/review";

const ALL = "all"; // ค่าของตัวเลือก "ทั้งหมด" ใน dropdown

const triggerClass =
  "h-[42px] min-w-[130px] rounded-sm border-border bg-surface px-3.5 text-xs dark:bg-surface";

type Props = {
  query: ReviewQuery;
  options: Pick<ReviewOverview, "games" | "years">;
};

// แถบด้านบน: แท็บ Most loved / All reviews, ปุ่มเขียนรีวิว, ตัวกรองเกม / ดาว / ปี
export function ReviewToolbar({ query, options }: Props) {
  const router = useRouter();

  // เปลี่ยนตัวกรองแล้วกลับไปเริ่มที่ 3 เดือนแรก
  function applyFilter(changes: Partial<ReviewQuery>) {
    router.push(reviewsHref(query, { ...changes, months: DEFAULT_MONTHS }), { scroll: false });
  }

  const gameItems = [
    { value: ALL, label: "All games" },
    ...options.games.map((g) => ({ value: String(g.appid), label: g.name })),
  ];

  const ratingItems = [
    { value: ALL, label: "Any star rating" },
    ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} star${n > 1 ? "s" : ""}` })),
  ];

  const yearItems = [
    { value: ALL, label: "All years" },
    ...options.years.map((y) => ({ value: String(y), label: String(y) })),
  ];
  if (query.year && !options.years.includes(query.year)) {
    yearItems.push({ value: String(query.year), label: String(query.year) });
  }

  const toNumber = (value: string | null) => (value && value !== ALL ? Number(value) : null);

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {/* แท็บ */}
      <nav className="flex gap-3" aria-label="Sort reviews">
        {REVIEW_TABS.map((tab) => {
          const active = query.sort === tab.value;
          return (
            <Link
              key={tab.value}
              href={reviewsHref(query, { sort: tab.value, months: DEFAULT_MONTHS })}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-[42px] items-center gap-2 rounded-sm border px-4 text-xs",
                active
                  ? "border-accent-soft bg-accent-soft text-accent"
                  : "border-border text-text-muted hover:text-text",
              )}
            >
              {tab.value === "loved" && <Flame className="size-3.5" />}
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={reviewsWriteHref(query)}
          scroll={false}
          className="flex h-[42px] items-center gap-2 rounded-sm bg-accent px-4 text-xs font-semibold text-accent-foreground hover:opacity-90"
        >
          <Plus className="size-4" /> Write a review
        </Link>

        <Select
          items={gameItems}
          value={query.game ? String(query.game) : ALL}
          onValueChange={(value) => applyFilter({ game: toNumber(value) })}
        >
          <SelectTrigger aria-label="Filter by game" className={triggerClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {gameItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={ratingItems}
          value={query.rating ? String(query.rating) : ALL}
          onValueChange={(value) => applyFilter({ rating: toNumber(value) })}
        >
          <SelectTrigger aria-label="Filter by star rating" className={triggerClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ratingItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={yearItems}
          value={query.year ? String(query.year) : ALL}
          onValueChange={(value) => applyFilter({ year: toNumber(value) })}
        >
          <SelectTrigger aria-label="Filter by year" className={cn(triggerClass, "min-w-[100px]")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {yearItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
