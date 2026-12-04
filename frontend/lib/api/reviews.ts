import { apiGet, apiSend } from "@/lib/api/client";
import type { Me, Review, ReviewInput } from "@/types/review";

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
