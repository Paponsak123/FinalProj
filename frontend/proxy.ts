import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// หน้าที่เข้าได้โดยไม่ต้อง login (design.md หัวข้อ 2)
const PUBLIC_PATHS = [
  "/",
  "/signin",
  "/signup",
  "/forgot-password",
  "/auth/callback",
  "/about",
  "/guidelines",
  "/privacy",
  "/terms",
];

// login อยู่แล้วเข้าหน้าพวกนี้ไม่ได้ (เด้งกลับหน้าแรก)
const GUEST_ONLY_PATHS = ["/signin", "/signup"];

// ทำงานก่อนทุกหน้า: 1) refresh session ใน cookie  2) กันหน้าที่ต้อง login
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        // ถ้า token หมดอายุแล้ว refresh ใหม่ ต้องเขียน cookie ใหม่ทั้งฝั่ง request (ให้หน้าเว็บอ่าน)
        // และฝั่ง response (ให้เบราว์เซอร์เก็บ)
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          // กัน CDN cache หน้าที่มี cookie ของผู้ใช้
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // getClaims() ตรวจลายเซ็นของ token จริง (ห้ามใช้ getSession() เช็กสิทธิ์ฝั่ง server)
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;

  // ถ้า Supabase ส่งลิงก์ในอีเมลกลับมาที่หน้าแรก (/?code=...) ส่งต่อให้ /auth/callback แลกเป็น session
  const code = request.nextUrl.searchParams.get("code");
  if (path === "/" && code) {
    const url = new URL("/auth/callback", request.url);
    url.searchParams.set("code", code);
    url.searchParams.set("next", "/");
    return redirectWithCookies(url, response);
  }

  if (!isSignedIn && !PUBLIC_PATHS.includes(path)) {
    const url = new URL("/signin", request.url);
    url.searchParams.set("next", path + request.nextUrl.search);
    return redirectWithCookies(url, response);
  }

  if (isSignedIn && GUEST_ONLY_PATHS.includes(path)) {
    return redirectWithCookies(new URL("/", request.url), response);
  }

  return response;
}

// ตอน redirect ต้องพา cookie ที่เพิ่ง refresh ไปด้วย ไม่งั้นผู้ใช้จะหลุด login
function redirectWithCookies(url: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  ["cache-control", "expires", "pragma"].forEach((key) => {
    const value = from.headers.get(key);
    if (value) redirect.headers.set(key, value);
  });
  return redirect;
}

export const config = {
  // ไม่ต้องรันกับไฟล์ของ Next.js และรูปภาพ
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
