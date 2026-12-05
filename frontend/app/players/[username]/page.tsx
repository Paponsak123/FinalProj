import { cookies } from "next/headers";
import { PlayerProfile } from "@/types/player";
import { PlayerProfileView } from "@/components/players/PlayerProfileView";

async function getPlayerByUsername(username: string): Promise<PlayerProfile | null> {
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

export default async function PlayerDynamicPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPlayerByUsername(username);

  if (!profile) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center gap-3 bg-neutral-900 px-6 text-center text-stone-100">
        <h1 className="font-['Space_Grotesk'] text-2xl font-bold">
          ไม่พบโปรไฟล์ผู้เล่น @{username}
        </h1>
        <p className="text-xs text-zinc-400">
          ตรวจสอบชื่อยูสเซอร์หรือเช็กว่าเปิดเซิร์ฟเวอร์ Backend พอร์ต 4000 แล้ว
        </p>
      </main>
    );
  }

  return <PlayerProfileView profile={profile} />;
}