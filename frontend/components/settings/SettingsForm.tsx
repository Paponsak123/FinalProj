"use client";

import { useState } from "react";
import Link from "next/link";
import { SteamConnect } from "@/components/settings/SteamConnect";
import { PlayerProfile } from "@/types/player";

export function SettingsForm({
  profile,
  openid,
}: {
  profile: PlayerProfile;
  // ค่า openid.* ใน URL ตอน Steam พากลับมาที่ /settings
  openid: Record<string, string> | null;
}) {
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      // โหลดหน้าใหม่ทั้งหน้า ให้ proxy อ่าน cookie ที่ถูกลบแล้ว (ไม่งั้นจะโดนเด้งออกจาก /signin)
      window.location.href = "/signin";
    } catch {
      setLoggingOut(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-800 pb-6">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold tracking-wider text-lime-300">
            ACCOUNT SETTINGS
          </span>
          <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-stone-100">
            Settings
          </h1>
        </div>

        <Link
          href={`/players/${profile.username}`}
          className="inline-flex h-10 items-center gap-2 rounded-[5px] border border-gray-800 bg-zinc-900 px-4 text-xs font-semibold text-stone-100 transition hover:border-zinc-600"
        >
          <span>← Back to profile</span>
        </Link>
      </div>

      {/* 1. Steam Connection: login ผ่าน Steam (OpenID) แล้ว backend ตรวจเอง */}
      <SteamConnect openid={openid} />

      {/* 2. Log out */}
      <section className="flex flex-col justify-between gap-4 rounded-[10px] border border-red-500/20 bg-zinc-900 p-6 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-stone-100">Log out</h2>
          <p className="text-xs text-zinc-400">
            ออกจากระบบบัญชี @{profile.username} บนเบราว์เซอร์นี้
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-[5px] border border-red-500/40 bg-red-500/10 px-6 text-xs font-semibold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
        >
          {loggingOut ? "Logging out..." : "Log out"}
        </button>
      </section>
    </div>
  );
}