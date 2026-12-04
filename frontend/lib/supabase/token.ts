import { ApiError } from "@/lib/api/client";
import { createClient } from "@/lib/supabase/client";

// token ของคนที่ login อยู่ (ส่งให้ backend ใน header Authorization)  ใช้ใน Client Component เท่านั้น
export async function getToken() {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new ApiError(401, "Please sign in again.");
  return data.session.access_token;
}
