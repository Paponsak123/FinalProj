import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Supabase client ฝั่ง server (Server Component, Route Handler, Server Action)
// อ่าน session จาก cookie ต้องสร้างใหม่ทุก request ห้ามเก็บไว้ใช้ซ้ำ
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component เขียน cookie ไม่ได้ ไม่เป็นไร เพราะ proxy.ts refresh session ให้แล้ว
          }
        },
      },
    },
  );
}
