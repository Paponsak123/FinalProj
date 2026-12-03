"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { apiGet } from "@/lib/api/client";
import { formatCompact } from "@/lib/format";
import type { GameList, GameSummary } from "@/types/game";

// ปกปกติจาก Steam (library_600x900.jpg) จริงๆ ได้แค่ 300x450 ขยายเต็มการ์ดแล้วเบลอ
// ไฟล์ที่ลงท้าย _2x ได้ 600x900 คมกว่า 2 เท่า จึงเปลี่ยนไปใช้ไฟล์นั้น
function sharpCover(url: string) {
  return url.replace("library_600x900.jpg", "library_600x900_2x.jpg");
}

// การ์ดรูปภาพด้านซ้ายของหน้า Sign in และ Sign up (ซ่อนบนจอเล็ก)
// ดึงเกมยอดนิยมมา แล้วสลับปกเกมทุก 5 วินาที
export function AuthHero({
  headline,
  description,
}: {
  headline: React.ReactNode;
  description: string;
}) {
  const [games, setGames] = useState<GameSummary[]>([]);
  const [index, setIndex] = useState(0); // เกมที่กำลังแสดงอยู่

  // 1) โหลดเกมยอดนิยม 6 เกมที่มีปก
  useEffect(() => {
    apiGet<GameList>("/api/games?sort=popular")
      .then((data) => setGames(data.games.filter((g) => g.cover_url).slice(0, 6)))
      .catch(() => {}); // backend ไม่ทำงาน: ใช้รูปเดิมไปก่อน
  }, []);

  // 2) เลื่อนไปเกมถัดไปทุก 5 วินาที (วนกลับไปเกมแรกเมื่อถึงเกมสุดท้าย)
  useEffect(() => {
    if (games.length < 2) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % games.length);
    }, 5000);
    return () => clearInterval(timer); // หยุดตอนออกจากหน้า
  }, [games.length]);

  const game = games[index];

  return (
    <div className="relative hidden h-[744px] overflow-hidden rounded-card lg:block">
      {/* ยังไม่มีข้อมูลเกม: ใช้รูปเดิม */}
      {games.length === 0 && (
        <Image
          src="/images/auth-hero.jpg"
          alt=""
          fill
          sizes="640px"
          priority
          className="object-cover"
        />
      )}

      {/* ปกเกมซ้อนกันทุกรูป อันที่เลือกอยู่ทึบ อันอื่นโปร่งใส จึงค่อยๆ จางเปลี่ยนกัน */}
      {games.map((g, i) => (
        <Image
          key={g.appid}
          src={sharpCover(g.cover_url!)}
          alt=""
          fill
          // ใช้ไฟล์จาก Steam ตรงๆ ไม่ให้ Next.js บีบอัดซ้ำจนภาพเบลอ
          unoptimized
          // ถ้าเกมนี้ไม่มีปกขนาดใหญ่ ให้กลับไปใช้ปกปกติ
          onError={(e) => {
            e.currentTarget.src = g.cover_url!;
          }}
          className={`object-cover transition-opacity duration-1000 ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* เงาไล่สีด้านล่างให้อ่านตัวหนังสือได้ */}
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-bg/50 to-bg" />

      {/* ป้ายด้านบน */}
      <p className="absolute top-10 left-10 flex items-center gap-2 text-[11px] font-semibold text-accent uppercase">
        <span className="size-1.5 rounded-full bg-accent" />
        For the love of the game
      </p>

      {/* ข้อความด้านล่าง */}
      <div className="absolute right-10 bottom-10 left-10">
        <h2 className="font-display text-5xl leading-[52px] font-bold tracking-tight">
          {headline}
        </h2>
        <p className="mt-4 max-w-[470px] text-base leading-[1.65] text-text-muted">
          {description}
        </p>

        {/* เกมที่ปกกำลังแสดงอยู่ */}
        {game && (
          <>
            <hr className="my-7 border-white/10" />
            <div
              key={game.appid}
              className="flex animate-in items-end justify-between gap-4 duration-700 fade-in"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-accent uppercase">
                  In the spotlight
                </p>
                <p className="mt-1.5 truncate font-display text-[21px]">
                  {game.name}
                </p>
                <p className="mt-2 text-xs text-text-subtle">
                  {[
                    game.release_year,
                    game.genres[0],
                    `${formatCompact(game.review_count)} reviews`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-accent">
                ★ {game.avg_rating !== null ? game.avg_rating.toFixed(1) : "–"}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
