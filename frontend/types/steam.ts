// รูปแบบข้อมูล Steam ที่ได้จาก backend (GET /api/steam, POST /api/steam/connect, /sync)

export type SteamProfile = {
  name: string;
  avatar_url: string | null;
  profile_url: string;
};

export type SteamStatus =
  | { connected: false }
  | {
      connected: true;
      steam_id: string;
      steam_synced_at: string | null;
      game_count: number; // เกมทั้งหมดใน library
      played_count: number; // เกมที่เคยเล่น (ชั่วโมง > 0)
      total_hours: number;
      recent_hours: number; // ชั่วโมงเล่นช่วง 2 สัปดาห์
      profile: SteamProfile | null; // ดึงจาก Steam ไม่ได้ = null
      is_private?: boolean; // มีเฉพาะตอน connect / sync: Steam ไม่ยอมให้ดูรายการเกม
    };
