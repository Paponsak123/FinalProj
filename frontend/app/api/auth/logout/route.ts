import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();

  for (const cookie of allCookies) {
    if (
      cookie.name.startsWith("sb-") ||
      cookie.name.includes("auth") ||
      cookie.name.includes("session")
    ) {
      cookieStore.delete(cookie.name);
    }
  }

  return NextResponse.json({ ok: true });
}