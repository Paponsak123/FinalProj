import { createBrowserClient } from "@supabase/ssr";

// Supabase client ฝั่งเบราว์เซอร์ (ใช้ใน component ที่มี "use client")
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
