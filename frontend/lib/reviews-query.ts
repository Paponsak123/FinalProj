import type { ReviewQuery, ReviewSort } from "@/types/review";

// แท็บด้านบนของหน้า /reviews
export const REVIEW_TABS: { value: ReviewSort; label: string }[] = [
  { value: "loved", label: "Most loved" },
  { value: "newest", label: "All reviews" },
];

export const DEFAULT_MONTHS = 3; // เปิดหน้ามาแสดง 3 เดือนล่าสุดก่อน

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

// ตัวเลขเต็มในช่วง min–max (ไม่ถูกต้อง = null)
function toInt(value: string | undefined, min: number, max: number) {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

// อ่านค่าจาก URL ของหน้า /reviews ให้เป็น ReviewQuery
export function parseReviewQuery(params: SearchParams): ReviewQuery {
  return {
    game: toInt(first(params.game), 1, 2147483647),
    rating: toInt(first(params.rating), 1, 5),
    year: toInt(first(params.year), 1970, 2100),
    sort: first(params.sort) === "newest" ? "newest" : "loved",
    months: toInt(first(params.months), 1, 240) ?? DEFAULT_MONTHS,
  };
}

// แปลง ReviewQuery กลับเป็น query string (ไม่ใส่ค่า default ให้ URL สั้น)
function toSearchParams(query: ReviewQuery) {
  const params = new URLSearchParams();
  if (query.game) params.set("game", String(query.game));
  if (query.rating) params.set("rating", String(query.rating));
  if (query.year) params.set("year", String(query.year));
  if (query.sort !== "loved") params.set("sort", query.sort);
  if (query.months !== DEFAULT_MONTHS) params.set("months", String(query.months));
  return params;
}

// ลิงก์ไปหน้า /reviews โดยเปลี่ยนบางค่า เช่น reviewsHref(query, { rating: 5 })
export function reviewsHref(query: ReviewQuery, changes: Partial<ReviewQuery> = {}) {
  const qs = toSearchParams({ ...query, ...changes }).toString();
  return qs ? `/reviews?${qs}` : "/reviews";
}

// ลิงก์เปิด popup Write a review บนหน้า /reviews
// ส่ง appid = เลือกเกมนั้นไว้ให้ (เช่นแก้รีวิวของตัวเอง), ไม่ส่ง = ใช้เกมที่กรองอยู่ หรือให้ค้นหาเอง
export function reviewsWriteHref(query: ReviewQuery, appid?: number) {
  const params = toSearchParams(query);
  params.set("write", String(appid ?? query.game ?? "new"));
  return `/reviews?${params}`;
}

// ลิงก์เปิด popup รีวิวเต็ม (?review=id) โดยยังอยู่ในหน้า /reviews เดิม
export function fullReviewHref(query: ReviewQuery, id: number) {
  const params = toSearchParams(query);
  params.set("review", String(id));
  return `/reviews?${params}`;
}

// อ่าน id รีวิวจาก ?review=123 (ไม่มีหรือไม่ถูกต้อง = null)
export function parseReviewParam(params: SearchParams) {
  return toInt(first(params.review), 1, Number.MAX_SAFE_INTEGER);
}

// ?write=new = เปิด popup แบบยังไม่เลือกเกม, ?write=123 = เลือกเกมนี้ไว้ให้
export function parseReviewsWrite(params: SearchParams): "new" | number | null {
  const value = first(params.write);
  if (value === "new") return "new";
  return toInt(value, 1, 2147483647);
}

// "2026-10" -> "October 2026"
export function monthLabel(month: string) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// id ของหัวข้อเดือน ใช้กับลิงก์ Jump to a month (#month-2026-10)
export const monthAnchor = (month: string) => `month-${month}`;
