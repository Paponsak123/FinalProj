import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Supabase client ฝั่ง server (อ่าน session จาก cookie)
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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
            // เรียกจาก Server Component ซึ่ง set cookie ไม่ได้ ปล่อยให้ middleware refresh session แทน
          }
        },
      },
    },
  );
}
