"use client";

import { useState } from "react";
import Link from "next/link";
import { FavoriteGame } from "@/types/player";

export function TopFavoritesSection({
  initialGames,
  isOwner,
}: {
  initialGames: FavoriteGame[];
  isOwner: boolean;
}) {
  const [games, setGames] = useState(initialGames);

  const handleRemove = async (e: React.MouseEvent, position: number) => {
    e.preventDefault();
    try {
      const res = await fetch(
        `http://localhost:4000/api/players/me/favorites/${position}`,
        { method: "DELETE", credentials: "include" }
      );
      if (res.ok) {
        setGames((prev) => prev.filter((g) => g.position !== position));
      }
    } catch (error) {
      console.error("Remove favorite error:", error);
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-semibold tracking-wider text-lime-300">
          A SHELF SAYS A LOT
        </span>
        <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-stone-100">
          Top 5 favorite games
        </h2>
      </div>

      {games.length === 0 ? (
        <div className="rounded-[10px] border border-gray-800 bg-zinc-900 p-6 text-xs text-zinc-400">
          ยังไม่มีรายการเกมโปรดใน Top 5
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {games.map((game) => (
            <Link
              key={game.position}
              href={`/games/${game.appid}`}
              className="group flex flex-col gap-3"
            >
              <div className="relative h-80 w-full overflow-hidden rounded-[5px] border border-white/10">
                <img
                  src={game.image || "https://placehold.co/243x310"}
                  alt={game.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/90" />

                <div className="absolute top-3 left-3 flex h-7 w-7 items-center justify-center rounded-[5px] border border-white/20 bg-neutral-900/90 font-['Space_Grotesk'] text-sm font-bold text-lime-300">
                  {game.rank}
                </div>

                {isOwner && (
                  <button
                    type="button"
                    onClick={(e) => handleRemove(e, game.position)}
                    aria-label="Remove from top 5"
                    className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-[5px] border border-white/20 bg-neutral-900/90 font-['Space_Grotesk'] text-lg font-bold text-lime-300 transition hover:border-lime-300"
                  >
                    −
                  </button>
                )}

                <div className="absolute inset-x-3 bottom-4 text-center font-['Space_Grotesk'] text-2xl font-bold uppercase leading-7 text-stone-100">
                  {game.short_title}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <h3 className="line-clamp-1 text-xs font-semibold text-stone-100">
                  {game.title}
                </h3>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="text-zinc-500">{game.year ?? "-"}</span>
                    <span className="text-lime-300">★ {game.rating}</span>
                  </div>
                  <span className="text-zinc-500">{game.hours_played} hrs</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}