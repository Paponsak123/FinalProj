"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { formatNumber } from "@/lib/format";
import { monthAnchor, monthLabel, reviewsHref } from "@/lib/reviews-query";
import type { ReviewOverview, ReviewQuery } from "@/types/review";

type Props = {
  query: ReviewQuery;
  months: ReviewOverview["months"];
};

// อ่าน #month-YYYY-MM จาก URL (เปิดลิงก์ที่มี # มา หรือกด back/forward)
function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}
const getHash = () => window.location.hash.slice(1);
const getServerHash = () => "";

// รายการเดือนใน "Jump to a month": เดือนที่กดเลือกเป็นสีเขียว (ยังไม่เลือก = เดือนล่าสุด)
export function MonthJumpList({ query, months }: Props) {
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);
  // Link ของ Next เปลี่ยน URL ด้วย pushState ซึ่งไม่ยิง hashchange เลยจำเดือนที่กดไว้เอง
  const [clicked, setClicked] = useState<string | null>(null);

  const fromHash = months.find((m) => monthAnchor(m.month) === hash)?.month;
  const selected = clicked ?? fromHash ?? months[0]?.month;

  return (
    <ul className="flex max-h-[280px] flex-col overflow-y-auto">
      {months.map((m, i) => {
        const isSelected = m.month === selected;
        return (
          <li key={m.month}>
            {/* เดือนที่ยังไม่ได้โหลด จะโหลดเพิ่มให้ถึงเดือนนั้นก่อน */}
            <Link
              href={`${reviewsHref(query, { months: Math.max(query.months, i + 1) })}#${monthAnchor(m.month)}`}
              onClick={() => setClicked(m.month)}
              aria-current={isSelected ? "true" : undefined}
              className={
                isSelected
                  ? "flex items-center justify-between py-2 text-[13px] font-semibold text-accent"
                  : "flex items-center justify-between py-2 text-[13px] text-text-muted hover:text-text"
              }
            >
              {monthLabel(m.month)}
              <span className="text-[10px] font-normal text-text-subtle">{formatNumber(m.count)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
