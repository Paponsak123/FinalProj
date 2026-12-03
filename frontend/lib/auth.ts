import { createClient } from "@/lib/supabase/server";

// ข้อมูลของคนที่ login อยู่ ที่ Navbar ใช้
export type CurrentUser = {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
};

// คืนผู้ใช้ที่ login อยู่ (ใช้ฝั่ง server) ถ้ายังไม่ login คืน null
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();

  // getClaims() ตรวจว่า token ถูกต้องจริง ไม่ใช่แค่อ่าน cookie
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, display_name, avatar_url")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) return null;

  return {
    id: userId,
    username: profile.username,
    displayName: profile.display_name,
    avatarUrl: profile.avatar_url,
  };
}
