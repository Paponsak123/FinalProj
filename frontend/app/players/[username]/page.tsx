import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { getGame } from "@/lib/api/games";
import { PlayerProfile } from "@/types/player";
import { PlayerProfileView, TabType } from "@/components/players/PlayerProfileView";
import { API_URL } from "@/lib/api/client";

async function getPlayerByUsername(
  username: string,
  accessToken: string | null
): Promise<PlayerProfile | null> {
  try {
    const res = await fetch(`${API_URL}/api/players/${username}`, {
      cache: "no-store",
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.username ? data : data?.profile ?? data?.data ?? null;
  } catch {
    return null;
  }
}

export default async function PlayerDynamicPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{
    tab?: string;
    review?: string;
    edit?: string;
    game?: string;
    write?: string;
  }>;
}) {
  const [{ username }, query, supabase] = await Promise.all([
    params,
    searchParams,
    createClient(),
  ]);

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const accessToken = session?.access_token ?? null;

  const [profile, currentUser] = await Promise.all([
    getPlayerByUsername(username, accessToken),
    getCurrentUser(),
  ]);

  if (!profile || !profile.username) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center gap-3 bg-neutral-900 px-6 text-center text-stone-100">
        <h1 className="font-['Space_Grotesk'] text-2xl font-bold">
          ไม่พบโปรไฟล์ผู้เล่น @{username}
        </h1>
      </main>
    );
  }

  const isOwner = Boolean(
    currentUser?.username &&
      currentUser.username.toLowerCase() === profile.username.toLowerCase()
  );

  const validTabs: TabType[] = ["overview", "games", "reviews"];
  const initialTab: TabType = validTabs.includes(query.tab as TabType)
    ? (query.tab as TabType)
    : "overview";

  const reviewsList = profile.recent_reviews ?? [];

  const reviewId = query.review ? Number(query.review) : null;
  const activeReview = reviewId
    ? reviewsList.find((r) => Number(r.id) === reviewId) ?? null
    : null;

  const editId = query.edit ? Number(query.edit) : null;
  const editingReview = editId
    ? reviewsList.find((r) => Number(r.id) === editId) ?? null
    : null;

  // ?game=123 = popup Game detail, ?write=123 = popup เขียนรีวิว (หาเกมไม่เจอ = ไม่เปิด)
  const loadGame = (value?: string) => {
    const appid = Number(value);
    return Number.isInteger(appid) && appid > 0 ? getGame(appid).catch(() => null) : null;
  };
  const [activeGame, writeGame] = await Promise.all([loadGame(query.game), loadGame(query.write)]);

  return (
    <PlayerProfileView
      profile={{ ...profile, is_owner: isOwner }}
      accessToken={accessToken}
      initialTab={initialTab}
      activeReview={activeReview}
      editingReview={editingReview}
      activeGame={activeGame}
      writeGame={writeGame}
    />
  );
}