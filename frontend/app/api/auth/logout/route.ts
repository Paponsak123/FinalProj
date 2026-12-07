import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createClient();
  await supabase.auth.signOut(); // ยกเลิก session ที่ Supabase + ลบ cookie ให้เอง
  return NextResponse.json({ ok: true });
}
