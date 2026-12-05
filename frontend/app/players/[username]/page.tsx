import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { PlayerProfile } from "@/types/player";
import { PlayerProfileView, TabType } from "@/components/players/PlayerProfileView";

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
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ tab?: string; review?: string; edit?: string }>;
}) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const cookieStore = await cookies();
  const accessToken = extractAccessToken(cookieStore.getAll());

  const [profile, currentUser] = await Promise.all([
    getPlayerByUsername(username),
    getCurrentUser(),
  ]);

  if (!profile) {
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

  const validTabs: TabType[] = ["overview", "games", "reviews", "wishlist"];
  const initialTab: TabType = validTabs.includes(query.tab as TabType)
    ? (query.tab as TabType)
    : "overview";

  const reviewId = query.review ? Number(query.review) : null;
  const activeReview = reviewId
    ? profile.recent_reviews.find((r) => Number(r.id) === reviewId) ?? null
    : null;

  const editId = query.edit ? Number(query.edit) : null;
  const editingReview = editId
    ? profile.recent_reviews.find((r) => Number(r.id) === editId) ?? null
    : null;

  return (
    <PlayerProfileView
      profile={{ ...profile, is_owner: isOwner }}
      accessToken={accessToken}
      initialTab={initialTab}
      activeReview={activeReview}
      editingReview={editingReview}
    />
  );
}