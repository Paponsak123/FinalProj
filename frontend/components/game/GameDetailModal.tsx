"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { MessageCircle, Pencil, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { sharpCover } from "@/lib/cover";
import type { GameDetail } from "@/types/game";

type Props = {
  game: GameDetail;
  // ลิงก์ของหน้า /games เดิม (ไม่มี ?game=) ใช้ตอนปิด popup
  closeHref: string;
  // ลิงก์เปิด popup Write a review ของเกมนี้
  writeHref: string;
};

// popup Game detail: เปิดเมื่อ URL มี ?game=123 ปิดแล้วกลับไปที่ closeHref
export function GameDetailModal({ game, closeHref, writeHref }: Props) {
  const router = useRouter();

  // กด X, กด Esc หรือกดพื้นที่ด้านนอก = ปิด popup
  function handleOpenChange(open: boolean) {
    if (!open) router.push(closeHref, { scroll: false });
  }

  const meta = [game.release_year, game.genres.slice(0, 2).join(", ")].filter(Boolean);

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />

        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-[960px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-card border border-border bg-surface outline-none md:grid-cols-[344px_1fr]">
          {/* ปกเกมด้านซ้าย (ซ่อนบนจอเล็ก) */}
          <div className="relative hidden min-h-[500px] md:block">
            {game.cover_url && (
              <Image
                src={sharpCover(game.cover_url)}
                alt={game.name}
                fill
                unoptimized
                onError={(e) => {
                  e.currentTarget.src = game.cover_url!;
                }}
                className="object-cover"
              />
            )}
          </div>

          {/* ข้อมูลเกมด้านขวา */}
          <div className="relative p-6 md:p-10">
            <DialogClose
              aria-label="Close"
              className="absolute top-5 right-5 flex size-9 items-center justify-center rounded-sm border border-border text-text-muted hover:text-text"
            >
              <X className="size-4" />
            </DialogClose>

            <p className="text-[11px] font-semibold text-accent uppercase">Game overview</p>

            <DialogTitle className="mt-5 pr-12 font-display text-[36px] leading-[1.14] font-bold">
              {game.name}
            </DialogTitle>

            {/* ปี · แนวเกม · คะแนน */}
            <p className="mt-4 flex flex-wrap items-center gap-2.5 text-xs text-text-muted">
              {meta.map((item) => (
                <span key={item} className="after:ml-2.5 after:content-['·']">
                  {item}
                </span>
              ))}
              <span className="font-semibold text-accent">
                ★ {game.avg_rating !== null ? game.avg_rating.toFixed(1) : "–"}
              </span>
            </p>

            {game.short_description && (
              <>
                <h3 className="mt-6 text-sm font-semibold">About the game</h3>
                <p className="mt-2.5 text-[15px] leading-[1.65] text-text-muted">
                  {game.short_description}
                </p>
              </>
            )}

            {/* ปุ่ม: ไปเขียนรีวิวเกมนี้ / ดูรีวิวของเกมนี้ */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link
                href={writeHref}
                scroll={false}
                className="flex h-11 items-center gap-2 rounded-sm border border-border px-4 text-[13px] font-semibold hover:border-accent"
              >
                <Pencil className="size-4" />
                Write a review
              </Link>
              <Link
                href={`/reviews?game=${game.appid}`}
                className="flex h-11 items-center gap-2 rounded-sm border border-border px-4 text-[13px] font-semibold hover:border-accent"
              >
                <MessageCircle className="size-4" />
                View reviews ({game.review_count})
              </Link>
            </div>

            {/* ผู้พัฒนา / ผู้จัดจำหน่าย */}
            <dl className="mt-6 text-sm">
              <div className="flex border-t border-border py-4">
                <dt className="w-[124px] shrink-0 text-[13px] text-text-muted">Developer</dt>
                <dd className="text-[15px]">{game.developer ?? "–"}</dd>
              </div>
              <div className="flex border-t border-border pt-4">
                <dt className="w-[124px] shrink-0 text-[13px] text-text-muted">Publisher</dt>
                <dd className="text-[15px]">{game.publisher ?? "–"}</dd>
              </div>
            </dl>
          </div>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}
