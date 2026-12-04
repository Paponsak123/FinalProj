"use client";

import { useState } from "react";
import { Star } from "lucide-react";

// คำอธิบายใต้ดาวแต่ละระดับ
export const RATING_LABELS = [
  "",
  "Didn’t click for me",
  "Had its moments",
  "Solid and enjoyable",
  "Really, really good",
  "An all-time favorite",
];

type Props = {
  value: number; // 0 = ยังไม่ได้ให้ดาว
  onChange: (value: number) => void;
};

// เลือกดาว 1–5: ชี้เมาส์แล้วดาวสว่างตาม กดเพื่อเลือก
export function StarRatingInput({ value, onChange }: Props) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-0.5" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            aria-pressed={value === n}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="flex size-10 items-center justify-center"
          >
            <Star
              className={
                n <= shown ? "size-8 fill-accent text-accent" : "size-8 text-[#404648]"
              }
            />
          </button>
        ))}
        <span className="ml-1 text-xs font-medium text-accent">{shown ? `${shown} / 5` : ""}</span>
      </div>
      <p className="h-4 text-[11px] text-text-muted">{shown ? RATING_LABELS[shown] : "Tap a star to rate"}</p>
    </div>
  );
}
