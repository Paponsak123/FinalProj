"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Heart, MessageCircle, Pencil, Star, X } from "lucide-react";
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { VerifiedBadge } from "@/components/review/VerifiedBadge";
import { ApiError } from "@/lib/api/client";
import {
  createComment,
  deleteComment,
  getComments,
  getMe,
  getMyLikes,
  setLike,
} from "@/lib/api/reviews";
import { formatCompact } from "@/lib/format";
import { getToken } from "@/lib/supabase/token";
import { cn } from "@/lib/utils";
import type { Me, Review, ReviewComment } from "@/types/review";

const MAX_COMMENT = 1000;

// "2026-10-18T..." -> "18 Oct 2026"
function longDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// รูปโปรไฟล์ หรือตัวอักษร 2 ตัวแรกของชื่อ
function Avatar({ url, name, size }: { url: string | null; name: string; size: number }) {
  return url ? (
    <Image src={url} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-accent-soft text-[10px] font-semibold text-accent uppercase"
      style={{ width: size, height: size }}
    >
      {name.slice(0, 2)}
    </span>
  );
}

type Props = {
  review: Review; // รีวิวที่ server ดึงมาให้แล้ว
  closeHref: string; // ลิงก์ตอนปิด popup
  editHref: string; // ลิงก์เปิด popup แก้รีวิว (แสดงเฉพาะรีวิวของตัวเอง)
};

// popup รีวิวเต็ม: อ่านรีวิวทั้งหมด, กด like, อ่าน/เขียน/ลบคอมเมนต์
export function FullReviewModal({ review, closeHref, editHref }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [me, setMe] = useState<Me | null>(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(review.like_count);
  const [comments, setComments] = useState<ReviewComment[] | null>(null); // null = กำลังโหลด
  const [likedComments, setLikedComments] = useState<number[]>([]);
  const [showSpoiler, setShowSpoiler] = useState(!review.is_spoiler);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  // เปิด popup: โหลดคอมเมนต์ (ไม่ต้อง login) + ว่าเราเป็นใครและกด like อะไรไว้ (ต้อง login)
  useEffect(() => {
    let ignore = false;

    getComments(review.id)
      .then((data) => !ignore && setComments(data.comments))
      .catch(() => !ignore && setComments([]));

    getToken()
      .then((token) => Promise.all([getMe(token), getMyLikes(review.id, token)]))
      .then(([profile, likes]) => {
        if (ignore) return;
        setMe(profile);
        setLiked(likes.review);
        setLikedComments(likes.comments);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [review.id]);

  // ปิด popup แล้วให้หน้าหลังโหลดใหม่ (จำนวน like/คอมเมนต์บนการ์ดจะอัปเดต)
  function close() {
    router.push(closeHref, { scroll: false });
    router.refresh();
  }

  function showError(err: unknown, fallback: string) {
    setError(err instanceof ApiError ? err.message : fallback);
  }

  // กด like รีวิว: เปลี่ยนบนจอทันที แล้วค่อยใช้ตัวเลขจริงจาก backend (ถ้าพลาดให้ย้อนกลับ)
  async function toggleReviewLike() {
    const next = !liked;
    setLiked(next);
    setLikeCount((n) => n + (next ? 1 : -1));
    try {
      const result = await setLike("reviews", review.id, next, await getToken());
      setLiked(result.liked);
      setLikeCount(result.like_count);
    } catch (err) {
      setLiked(!next);
      setLikeCount((n) => n + (next ? -1 : 1));
      showError(err, "Couldn’t update your like.");
    }
  }

  // กด like คอมเมนต์ (ทำแบบเดียวกับรีวิว)
  async function toggleCommentLike(comment: ReviewComment) {
    const next = !likedComments.includes(comment.id);
    const update = (isLiked: boolean, count: number) => {
      setLikedComments((ids) => (isLiked ? [...ids, comment.id] : ids.filter((id) => id !== comment.id)));
      setComments((list) => list?.map((c) => (c.id === comment.id ? { ...c, like_count: count } : c)) ?? null);
    };

    update(next, comment.like_count + (next ? 1 : -1));
    try {
      const result = await setLike("comments", comment.id, next, await getToken());
      update(result.liked, result.like_count);
    } catch (err) {
      update(!next, comment.like_count);
      showError(err, "Couldn’t update your like.");
    }
  }

  // ส่งคอมเมนต์ใหม่ (ต่อท้ายรายการ)
  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setPosting(true);
    setError("");
    try {
      const comment = await createComment(review.id, text, await getToken());
      setComments((list) => [...(list ?? []), comment]);
      setText("");
    } catch (err) {
      showError(err, "Couldn’t post your comment.");
    } finally {
      setPosting(false);
    }
  }

  async function handleDelete(comment: ReviewComment) {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(comment.id, await getToken());
      setComments((list) => list?.filter((c) => c.id !== comment.id) ?? null);
    } catch (err) {
      showError(err, "Couldn’t delete the comment.");
    }
  }

  // Reply: ไม่มีคอมเมนต์ซ้อนใน database จึงใส่ @ชื่อ ให้ในช่องพิมพ์แทน
  function reply(comment: ReviewComment) {
    setText((current) => `@${comment.username} ${current.replace(/^@\S+\s*/, "")}`);
    inputRef.current?.focus();
  }

  const author = review.display_name || review.username;
  const authorHref = `/players/${review.username.replace(/^@/, "")}`;
  const isMine = me?.id === review.user_id;
  const commentCount = comments?.length ?? review.comment_count;

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70" />

        <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-[820px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-xl border border-border bg-surface shadow-[0_24px_80px_rgba(0,0,0,0.44)] outline-none">
          <div className="flex flex-col gap-6 px-6 py-8 sm:px-9">
            {/* หัว: ปกเกม + ชื่อเกม + ดาว */}
            <div className="flex items-start gap-5 border-b border-border pb-6">
              <div className="relative h-[112px] w-[78px] shrink-0 overflow-hidden rounded-sm bg-[#111415]">
                {review.game_cover_url && (
                  <Image src={review.game_cover_url} alt="" fill sizes="78px" className="object-cover" />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2 pt-2">
                <p className="text-[10px] font-semibold text-accent uppercase">Full review</p>
                <DialogTitle className="font-display text-2xl leading-tight sm:text-[28px]">
                  {review.game_name}
                </DialogTitle>
                <div className="flex items-center gap-3">
                  <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={n <= review.rating ? "size-4 fill-accent text-accent" : "size-4 text-accent"}
                      />
                    ))}
                  </div>
                  {review.game_release_year && (
                    <span className="text-[11px] text-text-subtle">{review.game_release_year}</span>
                  )}
                </div>
              </div>
              <DialogClose
                aria-label="Close"
                className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-border text-text-muted hover:text-text"
              >
                <X className="size-5" />
              </DialogClose>
            </div>

            {/* คนเขียน */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Link href={authorHref} className="shrink-0">
                  <Avatar url={review.avatar_url} name={review.username} size={40} />
                </Link>
                <div className="flex flex-col gap-1">
                  <Link href={authorHref} className="w-fit text-[13px] font-semibold transition hover:text-accent">
                    {author}
                  </Link>
                  <span className="flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
                    <span>
                      reviewed
                      {review.hours_played !== null &&
                        ` • ${review.hours_played.toLocaleString("en-US")} hrs played`}
                    </span>
                    {review.is_verified && <VerifiedBadge />}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {isMine && (
                  <Link
                    href={editHref}
                    scroll={false}
                    className="flex items-center gap-1.5 text-[11px] text-accent hover:underline"
                  >
                    <Pencil className="size-3" /> Edit
                  </Link>
                )}
                <time dateTime={review.created_at} className="text-[11px] text-text-muted">
                  {longDate(review.created_at)}
                </time>
              </div>
            </div>

            {/* เนื้อรีวิว (มีสปอยล์ = ต้องกดก่อนถึงจะเห็น) */}
            {showSpoiler ? (
              <p className="text-[15px] leading-[1.75] whitespace-pre-line text-text-muted">{review.body}</p>
            ) : (
              <button
                type="button"
                onClick={() => setShowSpoiler(true)}
                className="rounded-sm border border-dashed border-border px-4 py-6 text-[13px] text-accent hover:border-accent"
              >
                This review contains spoilers. Tap to read it.
              </button>
            )}

            {/* like + จำนวนคอมเมนต์ */}
            <div className="flex items-center gap-5 border-t border-border pt-5 text-xs text-text-muted">
              <button
                type="button"
                onClick={toggleReviewLike}
                aria-pressed={liked}
                aria-label={liked ? "Unlike review" : "Like review"}
                className={cn("flex items-center gap-1.5 hover:text-text", liked && "text-accent")}
              >
                <Heart className={cn("size-4", liked && "fill-accent")} /> {formatCompact(likeCount)}
              </button>
              <span className="flex items-center gap-1.5">
                <MessageCircle className="size-4" /> {formatCompact(commentCount)}
              </span>
            </div>

            {/* คอมเมนต์ */}
            <section className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-display text-xl">Comments ({commentCount})</h3>
                <p className="text-xs text-text-muted">Join the conversation around this review.</p>
              </div>

              <form onSubmit={handlePost} className="flex gap-3">
                <label className="flex h-9 flex-1 items-center gap-2.5 rounded-sm border border-border bg-[#111415] px-3 focus-within:border-accent">
                  <MessageCircle className="size-4 shrink-0 text-text-subtle" />
                  <input
                    ref={inputRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    maxLength={MAX_COMMENT}
                    placeholder="Write a comment..."
                    aria-label="Write a comment"
                    className="w-full bg-transparent text-xs outline-none placeholder:text-text-subtle"
                  />
                </label>
                <button
                  type="submit"
                  disabled={!text.trim() || posting}
                  className="h-9 rounded-sm bg-accent px-4 text-xs font-semibold text-accent-foreground disabled:opacity-50"
                >
                  {posting ? "Posting…" : "Post"}
                </button>
              </form>

              {error && <p className="text-xs text-red-400">{error}</p>}

              {comments === null ? (
                <p className="text-xs text-text-subtle">Loading comments…</p>
              ) : comments.length === 0 ? (
                <p className="text-xs text-text-subtle">No comments yet. Start the conversation.</p>
              ) : (
                <ul className="flex flex-col gap-5">
                  {comments.map((comment) => {
                    const commentLiked = likedComments.includes(comment.id);
                    const commenterHref = `/players/${comment.username.replace(/^@/, "")}`;
                    return (
                      <li key={comment.id} className="flex gap-3">
                        <Link href={commenterHref} className="shrink-0">
                          <Avatar url={comment.avatar_url} name={comment.username} size={30} />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <Link
                                href={commenterHref}
                                className="text-xs font-semibold transition hover:text-accent"
                              >
                                {comment.display_name || comment.username}
                              </Link>
                              <span className="text-[10px] text-text-subtle">{longDate(comment.created_at)}</span>
                            </div>
                            <div className="flex items-center gap-3 text-[10px] text-text-muted">
                              <button
                                type="button"
                                onClick={() => toggleCommentLike(comment)}
                                aria-pressed={commentLiked}
                                className={cn("hover:text-text", commentLiked && "text-accent")}
                              >
                                Like{comment.like_count > 0 && ` · ${formatCompact(comment.like_count)}`}
                              </button>
                              <button type="button" onClick={() => reply(comment)} className="hover:text-text">
                                Reply
                              </button>
                              {me?.id === comment.user_id && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(comment)}
                                  className="hover:text-red-400"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-[13px] leading-relaxed break-words whitespace-pre-line text-text-muted">
                            {comment.body}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}