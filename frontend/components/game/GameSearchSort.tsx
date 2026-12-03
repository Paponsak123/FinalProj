"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SORT_OPTIONS, gamesHref } from "@/lib/games-query";
import type { GameQuery, GameSort } from "@/types/game";

// ช่องค้นหา + ตัวเลือกการเรียง
export function GameSearchSort({ query }: { query: GameQuery }) {
  const router = useRouter();
  const [text, setText] = useState(query.q);

  // พิมพ์เสร็จ 400ms ค่อยค้นหา จะได้ไม่ยิง API ทุกตัวอักษร
  const search = useDebouncedCallback((value: string) => {
    router.replace(gamesHref(query, { q: value.trim(), page: 1 }), { scroll: false });
  }, 400);

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <label className="flex h-[46px] flex-1 items-center gap-3 rounded-sm border border-border bg-surface px-4 focus-within:border-accent">
        <Search className="size-[18px] shrink-0 text-text-subtle" />
        <input
          type="search"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            search(e.target.value);
          }}
          placeholder="Search games, studios, or a world to get lost in..."
          aria-label="Search games"
          className="w-full bg-transparent text-[13px] outline-none placeholder:text-text-subtle"
        />
      </label>

      <Select
        items={SORT_OPTIONS}
        value={query.sort}
        onValueChange={(value) =>
          router.push(gamesHref(query, { sort: value as GameSort, page: 1 }), { scroll: false })
        }
      >
        <SelectTrigger
          aria-label="Sort games"
          className="h-11 min-w-[150px] rounded-sm border-border bg-surface px-3.5 text-[13px] dark:bg-surface"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
