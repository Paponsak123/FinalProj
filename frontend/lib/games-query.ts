import type { GamePeriod, GameQuery, GameSort } from "@/types/game";

// ตัวเลือกการเรียง (ต้องตรงกับ SORTS ใน backend/models/Game.js)
export const SORT_OPTIONS: { value: GameSort; label: string; ranking: string }[] = [
  { value: "popular", label: "Most played", ranking: "ranked by players" },
  { value: "rating", label: "Top rated", ranking: "ranked by rating" },
  { value: "reviews", label: "Most reviewed", ranking: "ranked by reviews" },
  { value: "newest", label: "Newest", ranking: "newest first" },
  { value: "name", label: "A–Z", ranking: "sorted by name" },
];

// Steam มีข้อมูลคนเล่นแค่ "2 สัปดาห์ล่าสุด" กับ "ทั้งหมด"
export const PERIOD_OPTIONS: { value: GamePeriod; label: string }[] = [
  { value: "recent", label: "Last 2 weeks" },
  { value: "all", label: "All time" },
];

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

// อ่านค่าจาก URL ของหน้า /games ให้เป็น GameQuery
export function parseGameQuery(params: SearchParams): GameQuery {
  const genre = params.genre;
  const year = Number(first(params.year));
  const page = Number(first(params.page));
  const sort = first(params.sort);

  return {
    q: first(params.q)?.trim() ?? "",
    genres: genre === undefined ? [] : Array.isArray(genre) ? genre : [genre],
    year: Number.isInteger(year) && year > 0 ? year : null,
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as GameSort) : "popular",
    period: first(params.period) === "all" ? "all" : "recent",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

// แปลง GameQuery กลับเป็น query string (ไม่ใส่ค่า default ให้ URL สั้น)
export function toSearchParams(query: GameQuery) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  for (const genre of query.genres) params.append("genre", genre);
  if (query.year) params.set("year", String(query.year));
  if (query.sort !== "popular") params.set("sort", query.sort);
  if (query.period !== "recent") params.set("period", query.period);
  if (query.page > 1) params.set("page", String(query.page));
  return params;
}

// ลิงก์ไปหน้า /games โดยเปลี่ยนบางค่า เช่น gamesHref(query, { page: 2 })
export function gamesHref(query: GameQuery, changes: Partial<GameQuery> = {}) {
  const qs = toSearchParams({ ...query, ...changes }).toString();
  return qs ? `/games?${qs}` : "/games";
}

// ลิงก์เปิด popup Game detail ของเกมนี้ โดยยังอยู่ในหน้า /games เดิม (ตัวกรองไม่หาย)
export function gameDetailHref(query: GameQuery, appid: number) {
  const params = toSearchParams(query);
  params.set("game", String(appid));
  return `/games?${params}`;
}

// อ่าน appid ของเกมที่จะเปิด popup จาก ?game=123 (ไม่มีหรือไม่ถูกต้อง = null)
export function parseGameParam(params: SearchParams) {
  const appid = Number(first(params.game));
  return Number.isInteger(appid) && appid > 0 ? appid : null;
}

// ลิงก์เปิด popup Write a review ของเกมนี้ บนหน้า /games เดิม
export function writeReviewHref(query: GameQuery, appid: number) {
  const params = toSearchParams(query);
  params.set("write", String(appid));
  return `/games?${params}`;
}

// อ่าน appid จาก ?write=123 (ไม่มีหรือไม่ถูกต้อง = null)
export function parseWriteParam(params: SearchParams) {
  const appid = Number(first(params.write));
  return Number.isInteger(appid) && appid > 0 ? appid : null;
}
