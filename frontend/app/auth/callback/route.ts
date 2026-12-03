import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

// ลิงก์ในอีเมล (ยืนยันอีเมล / ตั้งรหัสผ่านใหม่) และ OAuth (เช่น Google) กลับมาที่นี่
// แลกค่าใน URL เป็น session (cookie) แล้วพาไปหน้า ?next=
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const next = safeNext(params.get("next"));

  const supabase = await createClient();
  let ok = false;

  if (code) {
    // template อีเมลแบบ default และ OAuth ส่ง ?code= มา
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;

    // เปิดลิงก์คนละเครื่อง/เบราว์เซอร์กับที่สมัคร: Supabase ยืนยันอีเมลให้แล้ว
    // แต่ login ที่นี่ไม่ได้ (รหัสลับของ PKCE อยู่ใน cookie ของเครื่องที่สมัคร)
    if (error?.code === "pkce_code_verifier_not_found") {
      const url = new URL("/signin", request.url);
      url.searchParams.set(
        "error",
        next.startsWith("/reset-password") ? "other-device-reset" : "confirmed-elsewhere",
      );
      return NextResponse.redirect(url);
    }
  } else if (tokenHash && type) {
    // template อีเมลแบบ {{ .TokenHash }} ส่ง ?token_hash=&type= มา
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  }

  if (ok) {
    return NextResponse.redirect(new URL(next, request.url));
  }

  // ลิงก์หมดอายุหรือใช้ไปแล้ว
  const url = new URL("/signin", request.url);
  url.searchParams.set("error", "link");
  return NextResponse.redirect(url);
}
