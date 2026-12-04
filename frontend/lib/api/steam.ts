import { apiGet, apiSend } from "@/lib/api/client";
import type { SteamStatus } from "@/types/steam";

// ทุกฟังก์ชันที่นี่ต้อง login: รับ token ของ Supabase มาส่งให้ backend

// GET /api/steam
export function getSteamStatus(token: string) {
  return apiGet<SteamStatus>("/api/steam", token);
}

// POST /api/steam/connect  ส่งค่า openid.* ที่ Steam แนบมาใน URL ให้ backend ตรวจกับ Steam
export function connectSteam(params: Record<string, string>, token: string) {
  return apiSend<SteamStatus>("POST", "/api/steam/connect", token, { params });
}

// POST /api/steam/sync
export function syncSteam(token: string) {
  return apiSend<SteamStatus>("POST", "/api/steam/sync", token);
}

// DELETE /api/steam
export function disconnectSteam(token: string) {
  return apiSend<void>("DELETE", "/api/steam", token);
}
