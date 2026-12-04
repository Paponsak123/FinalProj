import type { Metadata } from "next";
import { SteamConnect } from "@/components/settings/SteamConnect";
import { pickOpenIdParams } from "@/lib/steam";

export const metadata: Metadata = {
  title: "Settings · Afterplay",
};

// /settings (ต้อง login: proxy.ts พาไปหน้า Sign in ให้เอง)
// Steam พากลับมาที่หน้านี้พร้อม ?openid.*=... หลังผู้ใช้ login Steam
export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const openid = pickOpenIdParams(await searchParams);

  return (
    <main className="mx-auto flex w-full max-w-[880px] flex-col gap-8 px-5 py-12 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[40px] leading-none font-bold">Settings</h1>
        <p className="text-[13px] text-text-muted">Manage your connected accounts.</p>
      </div>

      <SteamConnect openid={openid} />
    </main>
  );
}
