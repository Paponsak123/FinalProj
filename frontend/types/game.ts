// รูปแบบข้อมูลที่ได้จาก backend (GET /api/games ...)

export type GameSummary = {
  appid: number;
  name: string;
  cover_url: string | null;
  header_url: string | null;
  genres: string[];
  release_year: number | null;
  review_count: number;
  avg_rating: number | null;
  players: number;
};

// ข้อมูลเกมเดียว (GET /api/games/:appid) ใช้ใน popup Game detail
export type GameDetail = {
  appid: number;
  name: string;
  short_description: string | null;
  cover_url: string | null;
  header_url: string | null;
  genres: string[];
  release_year: number | null;
  developer: string | null;
  publisher: string | null;
  review_count: number;
  avg_rating: number | null;
};

export type GameList = {
  games: GameSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type GameFilterOptions = {
  genres: { name: string; count: number }[];
  years: number[];
};

export type GameSort = "popular" | "rating" | "reviews" | "newest" | "name";
export type GamePeriod = "recent" | "all";

// ค่าที่อยู่ใน URL ของหน้า /games
export type GameQuery = {
  q: string;
  genres: string[];
  year: number | null;
  sort: GameSort;
  period: GamePeriod;
  page: number;
};
