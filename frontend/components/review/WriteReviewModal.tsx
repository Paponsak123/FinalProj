"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { ArrowRight, Check, Search, Trash2, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { StarRatingInput } from "@/components/review/StarRatingInput";
import { apiGet, ApiError } from "@/lib/api/client";
import { createReview, deleteReview, getMe, getMyReview, updateReview } from "@/lib/api/reviews";
import { createClient } from "@/lib/supabase/client";
import type { GameList, GameSummary } from "@/types/game";
import type { Me, Review } from "@/types/review";

// ข้อมูลเกมที่ popup ต้องใช้ (มาจาก GameSummary หรือ GameDetail ก็ได้)
export type ReviewGame = Pick<GameSummary, "appid" | "name" | "cover_url" | "release_year" | "genres">;

type Props = {
  // เกมที่เลือกไว้ตอนเปิด (เช่นกดปุ่ม + บนการ์ด) หรือ null ให้ผู้ใช้ค้นหาเอง
  initialGame: ReviewGame | null;
  // ลิงก์ที่จะกลับไปตอนปิด popup
  closeHref: string;
};

const MAX_LENGTH = 5000;

// token ของคนที่ login อยู่ (ส่งให้ backend ใน header Authorization)
async function getToken() {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new ApiError(401, "Please sign in again.");
  return data.session.access_token;
}

// popup Write a review: เขียนรีวิวใหม่ หรือแก้/ลบรีวิวเดิมถ้าเคยรีวิวเกมนี้แล้ว
export function WriteReviewModal({ initialGame, closeHref }: Props) {
  const router = useRouter();

  const [me, setMe] = useState<Me | null>(null);
  const [game, setGame] = useState<ReviewGame | null>(initialGame);
  const [existing, setExisting] = useState<Review | null>(null); // รีวิวเดิม (ถ้ามี = โหมดแก้ไข)
  const hadExisting = useRef(false);
  const [rating, setRating] = useState(0);
  const [steamHours, setSteamHours] = useState<number | null>(null); // ชั่วโมงจาก Steam (อ่านอย่างเดียว)
  const [body, setBody] = useState("");
  const [spoiler, setSpoiler] = useState(false);

  const [search, setSearch] = useState("");
  const [results, setResults] = useState<GameSummary[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // โหลดชื่อคนที่ login (แสดง "Reviewing as ...")
  useEffect(() => {
    getToken()
      .then(getMe)
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  // เลือกเกมแล้ว: ถ้าเคยรีวิวเกมนี้ ให้ดึงรีวิวเดิมมาใส่ฟอร์ม (กลายเป็นการแก้ไข)
  useEffect(() => {
    if (!game) return;
    let ignore = false;

    getToken()
      .then((token) => getMyReview(game.appid, token))
      .then(({ review, steam_hours }) => {
        if (ignore) return;
        setExisting(review);
        setSteamHours(steam_hours);
        // เคยรีวิว = ใส่ข้อมูลเดิม, เปลี่ยนจากเกมที่เคยรีวิวมาเกมใหม่ = ล้างฟอร์ม
        // (ถ้ายังไม่เคยรีวิว ให้เก็บข้อความที่พิมพ์ไว้แล้ว ไม่ล้างทิ้ง)
        if (review || hadExisting.current) {
          setRating(review?.rating ?? 0);
          setBody(review?.body ?? "");
          setSpoiler(review?.is_spoiler ?? false);
        }
        hadExisting.current = Boolean(review);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [game]);

  // ค้นหาเกม: รอพิมพ์เสร็จ 300ms แล้วค่อยถาม backend
  const searchGames = useDebouncedCallback(async (text: string) => {
    if (!text.trim()) return setResults([]);
    const data = await apiGet<GameList>(`/api/games?q=${encodeURIComponent(text.trim())}&sort=name`);
    setResults(data.games.slice(0, 5));
  }, 300);

  function close() {
    router.push(closeHref, { scroll: false });
  }

  // บันทึก: ไม่เคยรีวิว = POST, เคยรีวิวแล้ว = PUT
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!game) return;
    setError("");
    setSaving(true);

    const input = {
      appid: game.appid,
      rating,
      body,
      is_spoiler: spoiler,
    };

    try {
      const token = await getToken();
      if (existing) {
        await updateReview(existing.id, input, token);
      } else {
        await createReview(input, token);
      }
      close();
      router.refresh(); // ให้คะแนนบนการ์ดเกมอัปเดต
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!existing || !window.confirm("Delete this review? This can’t be undone.")) return;
    setSaving(true);
    try {
      await deleteReview(existing.id, await getToken());
      close();
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn’t delete the review.");
      setSaving(false);
    }
  }

  const canSubmit = Boolean(game) && rating > 0 && body.trim().length > 0 && !saving;
  const name = me?.username ?? "…";

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />

        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-[664px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-xl border border-[#404648] bg-surface shadow-[0_24px_80px_rgba(0,0,0,0.44)] outline-none">
          <form onSubmit={handleSubmit}>
            {/* หัว popup */}
            <div className="flex flex-col gap-2.5 border-b border-border pt-7 pr-6 pb-6 pl-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <DialogTitle className="font-display text-[30px] font-bold">
                    {existing ? "Edit your review" : "Write a review"}
                  </DialogTitle>
                  <span className="rounded bg-[#24292b] px-2 py-1 text-[10px] font-semibold text-text-muted uppercase">
                    {existing ? "Editing" : "Draft"}
                  </span>
                </div>
                <DialogClose aria-label="Close" className="flex size-8 items-center justify-center text-text-muted hover:text-text">
                  <X className="size-6" />
                </DialogClose>
              </div>
              <p className="text-[13px] leading-normal text-text-muted">
                Your playtime. Your perspective. What stayed with you?
              </p>
            </div>

            <div className="flex flex-col gap-6 px-8 py-[26px]">
              {/* เลือกเกม */}
              <div className="flex flex-col gap-2.5">
                <p className="text-[13px] font-semibold">Game</p>
                <div className="relative">
                  <label className="flex h-11 items-center gap-2.5 rounded-sm border border-border bg-[#111415] px-3.5 focus-within:border-accent">
                    <Search className="size-4 text-text-muted" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        searchGames(e.target.value);
                      }}
                      placeholder="Search for a game…"
                      aria-label="Search for a game"
                      className="w-full bg-transparent text-[13px] outline-none placeholder:text-text-muted"
                    />
                  </label>

                  {results.length > 0 && (
                    <ul className="absolute top-12 right-0 left-0 z-10 overflow-hidden rounded-sm border border-border bg-surface shadow-lg">
                      {results.map((g) => (
                        <li key={g.appid}>
                          <button
                            type="button"
                            onClick={() => {
                              setGame(g);
                              setSearch("");
                              setResults([]);
                            }}
                            className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-[13px] hover:bg-accent-soft"
                          >
                            <span className="truncate">{g.name}</span>
                            <span className="shrink-0 text-[11px] text-text-muted">{g.release_year}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {game && (
                  <div className="flex items-center gap-3.5 rounded-sm border border-[#37452b] bg-[#1c241a] p-3">
                    <div className="relative h-[58px] w-11 shrink-0 overflow-hidden rounded-[3px] bg-bg">
                      {game.cover_url && (
                        <Image src={game.cover_url} alt="" fill sizes="44px" className="object-cover" />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <p className="truncate font-display text-[17px] font-medium">{game.name}</p>
                      <p className="text-[11px] text-text-muted">
                        {[game.release_year, game.genres[0]].filter(Boolean).join("  ·  ")}
                      </p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-accent">
                      <Check className="size-3.5" />
                      Selected
                    </span>
                  </div>
                )}
              </div>

              {/* ดาว + ชั่วโมงเล่น */}
              <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
                <div className="flex flex-1 flex-col gap-2">
                  <p className="text-[13px] font-semibold">Your rating</p>
                  <StarRatingInput value={rating} onChange={setRating} />
                </div>
                <div className="flex flex-col gap-2 sm:w-[170px]">
                  <p className="text-[13px] font-semibold">Hours played</p>
                  {/* ไม่ให้กรอกเอง: ดึงจาก Steam ของคนที่ login ถ้าไม่เคยเล่นจะไม่มีชั่วโมง */}
                  <div className="flex h-10 items-center justify-between gap-2 rounded-sm border border-border bg-[#111415] px-3">
                    <span className={steamHours === null ? "text-sm text-text-muted" : "text-sm"}>
                      {steamHours === null ? "—" : steamHours.toLocaleString("en-US")}
                    </span>
                    <span className="text-xs text-text-muted">hours</span>
                  </div>
                  <p className="text-[11px] text-text-muted">
                    {steamHours === null ? "No Steam playtime yet" : "Verified from Steam"}
                  </p>
                </div>
              </div>

              {/* ข้อความรีวิว */}
              <div className="flex flex-col gap-2.5">
                <label htmlFor="review-body" className="text-[13px] font-semibold">
                  Your review
                </label>
                <textarea
                  id="review-body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={MAX_LENGTH}
                  placeholder="What stayed with you after the credits rolled?"
                  className="min-h-[180px] resize-y rounded-sm border border-[#4b5650] bg-[#111415] p-4 text-sm leading-[1.75] outline-none placeholder:text-text-subtle focus:border-accent"
                />
                <div className="flex justify-between text-[11px]">
                  <span className="text-text-muted">Keep it honest. Keep it kind.</span>
                  <span className="text-text-subtle">
                    {body.length.toLocaleString("en-US")} / {MAX_LENGTH.toLocaleString("en-US")}
                  </span>
                </div>
              </div>

              <label className="flex w-fit cursor-pointer items-center gap-2.5 text-xs text-text-muted">
                <Checkbox
                  checked={spoiler}
                  onCheckedChange={(checked) => setSpoiler(checked === true)}
                  className="size-4 rounded-[3px] border-[#596164] bg-[#111415] dark:bg-[#111415] data-checked:border-accent data-checked:bg-accent data-checked:text-on-accent"
                />
                This review contains spoilers
              </label>

              {error && <p className="text-xs text-destructive">{error}</p>}
            </div>

            {/* ด้านล่าง: ชื่อคนเขียน + ปุ่ม */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-8 py-[22px]">
              <div className="flex items-center gap-2.5">
                {me?.avatar_url ? (
                  <Image src={me.avatar_url} alt="" width={30} height={30} className="size-[30px] rounded-full object-cover" />
                ) : (
                  <span className="flex size-[30px] items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent uppercase">
                    {name.charAt(0)}
                  </span>
                )}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-text-muted">Reviewing as</span>
                  <span className="text-[11px] font-semibold">{name}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {existing && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    aria-label="Delete review"
                    className="flex h-11 items-center gap-2 rounded-sm px-3 text-[13px] text-text-muted hover:text-destructive disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                    Delete
                  </button>
                )}
                <DialogClose
                  type="button"
                  className="flex h-11 items-center rounded-sm border border-border px-[18px] text-[13px] font-medium text-text-muted hover:text-text"
                >
                  Cancel
                </DialogClose>
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="flex h-11 items-center gap-2.5 rounded-sm bg-accent px-5 text-[13px] font-semibold text-bg hover:opacity-90 disabled:opacity-40"
                >
                  {saving ? "Saving…" : existing ? "Save changes" : "Publish review"}
                  <ArrowRight className="size-[15px]" />
                </button>
              </div>
            </div>
          </form>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}
