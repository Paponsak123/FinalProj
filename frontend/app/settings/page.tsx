import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { PlayerProfile } from "@/types/player";
import { SettingsForm } from "@/components/settings/SettingsForm";

function extractAccessToken(
  cookieList: { name: string; value: string }[]
): string | null {
  try {
    const authCookies = cookieList
      .filter((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (authCookies.length === 0) return null;

    let raw = authCookies.map((c) => c.value).join("");
    if (raw.startsWith("base64-")) {
      raw = Buffer.from(raw.slice(7), "base64").toString("utf-8");
    }
    const parsed = JSON.parse(raw);
    return typeof parsed?.access_token === "string" ? parsed.access_token : null;
  } catch {
    return null;
  }
}

async function getMyProfile(username: string): Promise<PlayerProfile | null> {
  try {
    const cookieStore = await cookies();
    const res = await fetch(`http://localhost:4000/api/players/${username}`, {
      cache: "no-store",
      headers: { Cookie: cookieStore.toString() },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user?.username) {
    redirect("/");
  }

  const cookieStore = await cookies();
  const accessToken = extractAccessToken(cookieStore.getAll());
  const profile = await getMyProfile(user.username);

  if (!profile) {
    redirect("/");
  }

  return (
    <main className="w-full flex-1 bg-neutral-900 text-stone-100">
      <SettingsForm profile={profile} accessToken={accessToken} />
    </main>
  );
}