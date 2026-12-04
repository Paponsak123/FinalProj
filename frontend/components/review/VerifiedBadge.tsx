import { BadgeCheck } from "lucide-react";

// ป้าย ✓ Verified: ชั่วโมงเล่นในรีวิวมาจาก Steam ของคนเขียนจริง (is_verified ตั้งโดย trigger ใน database)
export function VerifiedBadge() {
  return (
    <span
      title="Playtime verified from Steam"
      className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent"
    >
      <BadgeCheck className="size-3" aria-hidden />
      Verified
    </span>
  );
}
