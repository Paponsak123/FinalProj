// หน้าที่ Steam พากลับมาหลัง login (ต้องตรงกับ RETURN_PATH ใน backend/routes/steam.js)
export const STEAM_RETURN_PATH = "/settings";

// ลิงก์ไปหน้า login ของ Steam (OpenID 2.0)
// origin = เว็บเรา เช่น http://localhost:3000  Steam จะพากลับมาที่ origin + /settings พร้อมค่า openid.*
export function steamLoginUrl(origin: string) {
  const params = new URLSearchParams({
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "checkid_setup",
    "openid.return_to": origin + STEAM_RETURN_PATH,
    "openid.realm": origin,
    "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
    "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
  });
  return `https://steamcommunity.com/openid/login?${params}`;
}

// เก็บเฉพาะค่า openid.* จาก searchParams ของหน้า (ไม่มี = null)
export function pickOpenIdParams(params: Record<string, string | string[] | undefined>) {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (key.startsWith("openid.") && typeof value === "string") result[key] = value;
  }
  return Object.keys(result).length > 0 ? result : null;
}
