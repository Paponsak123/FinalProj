"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PlayerProfile } from "@/types/player";

export function SettingsForm({
  profile,
  accessToken,
}: {
  profile: PlayerProfile;
  accessToken: string | null;
}) {
  const router = useRouter();
  const [steamInput, setSteamInput] = useState(profile.steam_id || "");
  const [steamLoading, setSteamLoading] = useState(false);
  const [steamMessage, setSteamMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleConnectSteam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (steamLoading) return;
    setSteamLoading(true);
    setSteamMessage(null);

    try {
      const res = await fetch("http://localhost:4000/api/steam/connect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          steamId: steamInput.trim(),
          steam_id: steamInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSteamMessage({ type: "err", text: data.error || "เชื่อมต่อ Steam ไม่สำเร็จ" });
        return;
      }
      setSteamMessage({ type: "ok", text: "เชื่อมต่อบัญชี Steam เรียบร้อยแล้ว" });
      router.refresh();
    } catch {
      setSteamMessage({ type: "err", text: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" });
    } finally {
      setSteamLoading(false);
    }
  };

  const handleSyncSteam = async () => {
    if (steamLoading) return;
    setSteamLoading(true);
    setSteamMessage(null);

    try {
      const res = await fetch("http://localhost:4000/api/steam/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        setSteamMessage({ type: "err", text: data.error || "ซิงค์ข้อมูลเกมไม่สำเร็จ" });
        return;
      }
      setSteamMessage({ type: "ok", text: "ซิงค์คลังเกมจาก Steam สำเร็จ!" });
      router.refresh();
    } catch {
      setSteamMessage({ type: "err", text: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" });
    } finally {
      setSteamLoading(false);
    }
  };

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

      {/* 1. Steam Connection */}
      <section className="flex flex-col gap-5 rounded-[10px] border border-gray-800 bg-zinc-900 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-stone-100">
              Steam Connection
            </h2>
            <p className="text-xs text-zinc-400">
              เชื่อมต่อบัญชี Steam เพื่อนำเข้าประวัติการเล่นและชั่วโมงเล่นเกมของคุณ
            </p>
          </div>
          {profile.steam_id && (
            <span className="rounded-full bg-lime-300/15 px-3 py-1 text-[11px] font-semibold text-lime-300">
              Connected
            </span>
          )}
        </div>

        <form onSubmit={handleConnectSteam} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={steamInput}
            onChange={(e) => setSteamInput(e.target.value)}
            placeholder="กรอก Steam ID 64 หลัก หรือลิงก์โปรไฟล์ Steam"
            className="h-11 flex-1 rounded-[5px] border border-gray-800 bg-neutral-900 px-3.5 text-xs text-stone-100 placeholder:text-zinc-500 focus:border-lime-300 focus:outline-none"
          />
          <button
            type="submit"
            disabled={steamLoading || !steamInput.trim()}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-[5px] bg-lime-300 px-5 text-xs font-semibold text-stone-900 transition hover:bg-lime-200 disabled:opacity-50"
          >
            {steamLoading
              ? "Processing..."
              : profile.steam_id
              ? "Update Steam"
              : "Connect Steam"}
          </button>
        </form>

        {profile.steam_id && (
          <div className="flex items-center justify-between border-t border-gray-800 pt-4 text-xs">
            <span className="text-zinc-400">
              Steam ID: <strong className="text-stone-100">{profile.steam_id}</strong>
            </span>
            <button
              type="button"
              onClick={handleSyncSteam}
              disabled={steamLoading}
              className="rounded-[5px] border border-gray-700 bg-neutral-900 px-3.5 py-2 font-semibold text-stone-100 transition hover:border-lime-300 hover:text-lime-300 disabled:opacity-50"
            >
              ↻ Sync games now
            </button>
          </div>
        )}

        {steamMessage && (
          <div
            className={`rounded-[5px] border px-4 py-3 text-xs ${
              steamMessage.type === "ok"
                ? "border-lime-300/40 bg-lime-300/10 text-lime-300"
                : "border-red-500/40 bg-red-500/10 text-red-400"
            }`}
          >
            {steamMessage.text}
          </div>
        )}
      </section>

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