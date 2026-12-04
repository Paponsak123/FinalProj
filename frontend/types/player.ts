export interface FavoriteGame {
  position: number;
  rank: string;
  appid: number;
  title: string;
  short_title: string;
  year: number | null;
  image: string | null;
  rating: string;
  hours_played: string | number;
}

export interface RecentlyPlayedGame {
  appid: number;
  title: string;
  image: string | null;
  is_active: boolean;
  status: string;
  last_played: string | null;
  rating: number | null;
  total_hours: string | number;
  recent_hours: string | number;
}

export interface PlayerReview {
  id: number;
  appid: number;
  rating: number;
  content: string;
  hours_played: string | number | null;
  is_spoiler: boolean;
  is_verified: boolean;
  date: string;
  game: string;
  cover_text: string;
  year: number | null;
  cover: string | null;
  user: string;
  avatar: string | null;
  like_count: number;
  comment_count: number;
}

export interface PlayerProfile {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
  banner: string | null;
  bio: string;
  joined: string;
  steam_id: string | null;
  steam_url: string | null;
  recent_two_weeks_hours: string;
  is_owner: boolean;
  stats: {
    games_played: number;
    reviews: number;
    total_hours: number;
    favorites: number;
  };
  top_favorites: FavoriteGame[];
  recently_played: RecentlyPlayedGame[];
  recent_reviews: PlayerReview[];
}