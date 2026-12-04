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
