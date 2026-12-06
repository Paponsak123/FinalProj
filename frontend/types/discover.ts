export interface SpotlightGame {
  appid: number;
  name: string;
  header_url: string | null;
  cover_url: string | null;
  release_year: number | null;
  genres: string[];
  avg_rating: string | null;
  review_count: number;
  recent_players: number;
}

export interface PopularGame {
  appid: number;
  name: string;
  short_title: string;
  release_year: number | null;
  cover_url: string | null;
  avg_rating: string | null;
  review_count: number;
  recent_players: number;
}

export interface CommunityReview {
  id: number;
  appid: number;
  rating: number;
  content: string;
  hours_played: string | number | null;
  time_ago: string;
  game: string;
  cover_text: string;
  year: number | null;
  cover: string | null;
  user: string;
  avatar: string | null;
  likes: number;
  comments: number;
}

export interface FeaturedPlayer {
  id: string;
  username: string;
  name: string;
  avatar: string | null;
  bio: string | null;
  games_played: number;
  reviews_count: number;
  favorites_count: number;
  favorites: {
    appid: number;
    name: string;
    cover_url: string | null;
  }[];
}

export interface DiscoverData {
  spotlight: SpotlightGame | null;
  spotlights?: SpotlightGame[]; // เกมที่หมุนใน Hero (ตัวแรก = spotlight)
  popular_games: PopularGame[];
  community_reviews: CommunityReview[];
  featured_player: FeaturedPlayer | null;
}