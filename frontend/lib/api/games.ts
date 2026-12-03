import { apiGet } from "@/lib/api/client";
import { toSearchParams } from "@/lib/games-query";
import type { GameFilterOptions, GameList, GameQuery } from "@/types/game";

// GET /api/games?...
export function getGames(query: GameQuery) {
  return apiGet<GameList>(`/api/games?${toSearchParams(query)}`);
}

// GET /api/games/filters
export function getGameFilterOptions() {
  return apiGet<GameFilterOptions>("/api/games/filters");
}
