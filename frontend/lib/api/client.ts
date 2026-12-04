// ที่อยู่ของ backend (Express) ตั้งใน .env.local ได้ ถ้าไม่ตั้งจะใช้ localhost:4000
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// error จาก backend: เก็บ status และข้อความ { error: "..." } ที่ backend ส่งมา
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function handle<T>(res: Response, label: string): Promise<T> {
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, data?.error ?? `${label} failed with ${res.status}`);
  }
  if (res.status === 204) return undefined as T; // ลบสำเร็จ ไม่มี body
  return res.json() as Promise<T>;
}

// เรียก GET ไปที่ backend แล้วคืนค่า JSON (ส่ง token ด้วยถ้า route นั้นต้อง login)
export async function apiGet<T>(path: string, token?: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return handle<T>(res, `GET ${path}`);
}

// เรียก POST / PUT / DELETE (ต้อง login ทุกครั้ง)
export async function apiSend<T>(
  method: "POST" | "PUT" | "DELETE",
  path: string,
  token: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined && { "Content-Type": "application/json" }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return handle<T>(res, `${method} ${path}`);
}
