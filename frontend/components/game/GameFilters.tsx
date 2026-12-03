"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { gamesHref } from "@/lib/games-query";
import type { GameFilterOptions, GameQuery } from "@/types/game";

type GameFiltersProps = {
  query: GameQuery;
  options: GameFilterOptions;
};

const checkboxClass =
  "size-4 rounded-[3px] border-border bg-bg dark:bg-bg data-checked:border-accent data-checked:bg-accent data-checked:text-on-accent";

// แถบตัวกรองด้านซ้าย: แนวเกม (จาก Steam) และปีที่ออก
export function GameFilters({ query, options }: GameFiltersProps) {
  const router = useRouter();

  // เปลี่ยนตัวกรองแล้วกลับไปหน้า 1 เสมอ
  function update(changes: Partial<GameQuery>) {
    router.push(gamesHref(query, { ...changes, page: 1 }), { scroll: false });
  }

  function toggleGenre(genre: string) {
    const genres = query.genres.includes(genre)
      ? query.genres.filter((g) => g !== genre)
      : [...query.genres, genre];
    update({ genres });
  }

  const yearItems = [
    { value: "any", label: "Any year" },
    ...options.years.map((y) => ({ value: String(y), label: String(y) })),
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col gap-7 rounded-card border border-border bg-surface p-5 lg:w-[224px]">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">Filters</h2>
        <SlidersHorizontal className="size-4 text-accent" />
      </div>

      {/* แนวเกม */}
      <fieldset className="flex flex-col gap-[15px]">
        <legend className="mb-[15px] text-[11px] font-semibold text-text-muted uppercase">Genre</legend>

        <label className="flex cursor-pointer items-center gap-2.5 text-xs">
          <Checkbox
            className={checkboxClass}
            checked={query.genres.length === 0}
            onCheckedChange={() => update({ genres: [] })}
          />
          <span className={query.genres.length === 0 ? "text-text" : "text-text-muted"}>
            All genres
          </span>
        </label>

        {options.genres.map((genre) => {
          const checked = query.genres.includes(genre.name);
          return (
            <label key={genre.name} className="flex cursor-pointer items-center gap-2.5 text-xs">
              <Checkbox
                className={checkboxClass}
                checked={checked}
                onCheckedChange={() => toggleGenre(genre.name)}
              />
              <span className={checked ? "text-text" : "text-text-muted"}>{genre.name}</span>
              <span className="ml-auto text-[11px] text-text-subtle">{genre.count}</span>
            </label>
          );
        })}
      </fieldset>

      <div className="h-px bg-border" />

      {/* ปีที่ออก */}
      <div className="flex flex-col gap-2.5">
        <p className="text-[11px] font-semibold text-text-muted uppercase">Release year</p>
        <Select
          items={yearItems}
          value={query.year ? String(query.year) : "any"}
          onValueChange={(value) => update({ year: value && value !== "any" ? Number(value) : null })}
        >
          <SelectTrigger className="h-11 w-full rounded-sm border-border bg-surface px-3.5 text-[13px] dark:bg-surface">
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

      <Link
        href={gamesHref(query, { genres: [], year: null, page: 1 })}
        scroll={false}
        className="text-xs text-accent hover:underline"
      >
        Reset filters
      </Link>
    </aside>
  );
}
