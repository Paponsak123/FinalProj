// ที่อยู่ของ backend (Express) ตั้งใน .env.local ได้ ถ้าไม่ตั้งจะใช้ localhost:4000
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// เรียก GET ไปที่ backend แล้วคืนค่า JSON
export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`GET ${path} failed with ${res.status}`);
  }
  return res.json() as Promise<T>;
}
