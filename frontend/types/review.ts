// รูปแบบข้อมูลรีวิวที่ได้จาก backend (GET/POST/PUT /api/reviews)

export type Review = {
  id: number;
  appid: number;
  rating: number;
  body: string;
  hours_played: number | null;
  is_spoiler: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  game_name: string;
  game_cover_url: string | null;
  game_release_year: number | null;
  like_count: number;
  comment_count: number;
};

// ข้อมูลที่ส่งไปตอนเขียน/แก้รีวิว (ชั่วโมงเล่นไม่ต้องส่ง backend ดึงจาก Steam เอง)
export type ReviewInput = {
  appid: number;
  rating: number;
  body: string;
  is_spoiler: boolean;
};

// โปรไฟล์ของคนที่ login (GET /api/me)
export type Me = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
};

// ---------- หน้า /reviews ----------

// loved = Most loved (like เยอะสุดก่อน), newest = All reviews (ใหม่สุดก่อน)
export type ReviewSort = "loved" | "newest";

// ค่าที่อ่านจาก URL ของหน้า /reviews
export type ReviewQuery = {
  game: number | null; // ?game=appid
  rating: number | null; // ?rating=1-5
  year: number | null; // ?year=2026
  sort: ReviewSort; // ?sort=newest (ไม่ใส่ = loved)
  months: number; // ?months=4 แสดงกี่เดือน (กด Load เพิ่มทีละเดือน)
};

// GET /api/reviews/overview
export type ReviewOverview = {
  months: { month: string; count: number }[]; // month = "2026-10"
  games: { appid: number; name: string; count: number }[];
  years: number[];
  trending: { appid: number; name: string; cover_url: string | null; review_count: number }[];
};

// ---------- popup รีวิวเต็ม ----------

// คอมเมนต์ใต้รีวิว (GET /api/reviews/:id/comments)
export type ReviewComment = {
  id: number;
  review_id: number;
  body: string;
  created_at: string;
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  like_count: number;
};

// ผลของการกด like / เลิก like
export type LikeResult = { liked: boolean; like_count: number };

// คนที่ login กด like อะไรไว้บ้างในรีวิวนี้ (GET /api/reviews/:id/likes/mine)
export type MyLikes = { review: boolean; comments: number[] };
