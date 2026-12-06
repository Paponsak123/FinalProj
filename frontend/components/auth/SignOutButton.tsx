"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ปุ่ม Sign out (เอาไปวางในแท็บ Settings ของหน้า Profile)
export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut(); // ลบ session (cookie) ออก
    router.push("/signin");
    router.refresh(); // ให้หน้าเว็บฝั่ง server อ่าน session ใหม่
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="flex h-[38px] items-center gap-2 rounded-sm border border-border px-4 text-sm font-medium text-text-muted hover:text-text"
    >
      <LogOut className="size-4" />
      Sign out
    </button>
  );
}
