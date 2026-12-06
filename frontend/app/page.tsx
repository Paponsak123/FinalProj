import { getCurrentUser } from "@/lib/auth";
import { DiscoverData } from "@/types/discover";
import { DiscoverView } from "@/components/discover/DiscoverView";
import { API_URL } from "@/lib/api/client";

async function getDiscoverData(): Promise<DiscoverData> {
  try {
    const res = await fetch(`${API_URL}/api/discover`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        spotlight: null,
        popular_games: [],
        community_reviews: [],
        featured_player: null,
      };
    }
    return res.json();
  } catch {
    return {
      spotlight: null,
      popular_games: [],
      community_reviews: [],
      featured_player: null,
    };
  }
}

export default async function HomePage() {
  const [data, user] = await Promise.all([
    getDiscoverData(),
    getCurrentUser(),
  ]);

  return <DiscoverView data={data} user={user} />;
}