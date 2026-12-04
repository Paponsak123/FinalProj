import { apiGet, apiSend } from "@/lib/api/client";
import type {
  LikeResult,
  Me,
  MyLikes,
  Review,
  ReviewComment,
  ReviewInput,
  ReviewOverview,
  ReviewQuery,
} from "@/types/review";

// ทุกฟังก์ชันที่นี่ต้อง login: รับ token ของ Supabase มาส่งให้ backend

// GET /api/me
export function getMe(token: string) {
  return apiGet<Me>("/api/me", token);
}

// GET /api/reviews/mine?appid=  (ยังไม่เคยรีวิว = review: null)
// steam_hours = ชั่วโมงเล่นจาก Steam (ไม่เคยเล่น = null)
export function getMyReview(appid: number, token: string) {
  return apiGet<{ review: Review | null; steam_hours: number | null }>(
    `/api/reviews/mine?appid=${appid}`,
    token,
  );
}

// POST /api/reviews
export function createReview(input: ReviewInput, token: string) {
  return apiSend<Review>("POST", "/api/reviews", token, input);
}

// PUT /api/reviews/:id
export function updateReview(id: number, input: ReviewInput, token: string) {
  return apiSend<Review>("PUT", `/api/reviews/${id}`, token, input);
}

// DELETE /api/reviews/:id
export function deleteReview(id: number, token: string) {
  return apiSend<void>("DELETE", `/api/reviews/${id}`, token);
}

// ---------- หน้า /reviews (ไม่ต้อง login) ----------

// แปลงตัวกรองเป็น query string ของ backend (ใช้ชื่อ appid แทน game)
function reviewFilterParams(query: ReviewQuery) {
  const params = new URLSearchParams();
  if (query.game) params.set("appid", String(query.game));
  if (query.rating) params.set("rating", String(query.rating));
  if (query.year) params.set("year", String(query.year));
  return params;
}

// GET /api/reviews?...&since=2026-10&sort=loved  (since = เอารีวิวตั้งแต่ต้นเดือนนั้น)
export function getReviews(query: ReviewQuery, since: string | null) {
  const params = reviewFilterParams(query);
  params.set("sort", query.sort);
  if (since) params.set("since", since);
  return apiGet<{ reviews: Review[] }>(`/api/reviews?${params}`);
}

// GET /api/reviews/overview  (เดือนที่มีรีวิว, ตัวเลือก dropdown, เกมที่คนพูดถึง)
export function getReviewOverview(query: ReviewQuery) {
  return apiGet<ReviewOverview>(`/api/reviews/overview?${reviewFilterParams(query)}`);
}

// ---------- popup รีวิวเต็ม ----------

// GET /api/reviews/:id  (ไม่ต้อง login)
export function getReview(id: number) {
  return apiGet<Review>(`/api/reviews/${id}`);
}

// GET /api/reviews/:id/comments  (ไม่ต้อง login)
export function getComments(reviewId: number) {
  return apiGet<{ comments: ReviewComment[] }>(`/api/reviews/${reviewId}/comments`);
}

// GET /api/reviews/:id/likes/mine
export function getMyLikes(reviewId: number, token: string) {
  return apiGet<MyLikes>(`/api/reviews/${reviewId}/likes/mine`, token);
}

// POST /api/reviews/:id/comments
export function createComment(reviewId: number, body: string, token: string) {
  return apiSend<ReviewComment>("POST", `/api/reviews/${reviewId}/comments`, token, { body });
}

// DELETE /api/comments/:id
export function deleteComment(id: number, token: string) {
  return apiSend<void>("DELETE", `/api/comments/${id}`, token);
}

// กด like (POST) / เลิก like (DELETE) ของรีวิวหรือคอมเมนต์
export function setLike(type: "reviews" | "comments", id: number, liked: boolean, token: string) {
  return apiSend<LikeResult>(liked ? "POST" : "DELETE", `/api/${type}/${id}/likes`, token);
}
