import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { API_URL } from "@/lib/api/client";
import { pickOpenIdParams } from "@/lib/steam";
import { PlayerProfile } from "@/types/player";
import { SettingsForm } from "@/components/settings/SettingsForm";

export const metadata: Metadata = {
  title: "Settings · Afterplay",
};

async function getMyProfile(username: string): Promise<PlayerProfile | null> {
  try {
    const res = await fetch(`${API_URL}/api/players/${encodeURIComponent(username)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// /settings (ต้อง login: proxy.ts พาไปหน้า Sign in ให้เอง)
// Steam พากลับมาที่หน้านี้พร้อม ?openid.*=... หลังผู้ใช้ login Steam
export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const user = await getCurrentUser();
  if (!user?.username) {
    redirect("/");
  }

  const profile = await getMyProfile(user.username);
  if (!profile) {
    redirect("/");
  }

  const openid = pickOpenIdParams(await searchParams);

  return (
    <main className="w-full flex-1 bg-neutral-900 text-stone-100">
      <SettingsForm profile={profile} openid={openid} />
    </main>
  );
}
