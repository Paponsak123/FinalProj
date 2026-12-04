import Link from "next/link";
import { RecentlyPlayedGame } from "@/types/player";

export function RecentlyPlayedSection({
  username,
  totalGamesCount,
  recentTwoWeeksHours,
  games,
}: {
  username: string;
  totalGamesCount: number;
  recentTwoWeeksHours: string;
  games: RecentlyPlayedGame[];
}) {
  const renderStars = (rating: number | null) => {
    if (!rating) return <span className="text-zinc-600">Not rated</span>;
    return "★".repeat(rating) + "☆".repeat(5 - rating);
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-semibold tracking-wider text-lime-300">
            BACK IN THESE WORLDS
          </span>
          <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-stone-100">
            Recently played
          </h2>
        </div>

        <Link
          href={`/players/${username}/games`}
          className="inline-flex items-center gap-2 pb-1 text-xs text-zinc-400 transition hover:text-stone-100"
        >
          <span>All {totalGamesCount} games</span>
          <span className="text-lime-300">→</span>
        </Link>
      </div>

      {games.length === 0 ? (
        <div className="rounded-[10px] border border-gray-800 bg-zinc-900 p-6 text-xs text-zinc-400">
          ยังไม่มีข้อมูลเกมที่เล่นจาก Steam
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <Link
              key={game.appid}
              href={`/games/${game.appid}`}
              className="flex items-start gap-4 rounded-[10px] border border-gray-800 bg-zinc-900 p-4 transition hover:border-zinc-700"
            >
              <div className="relative h-32 w-20 shrink-0 overflow-hidden rounded-[5px] border border-white/10">
                <img
                  src={game.image || "https://placehold.co/82x122"}
                  alt={game.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/90" />
              </div>

              <div className="flex flex-1 flex-col gap-2.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span
                    className={`font-medium ${
                      game.is_active ? "text-lime-300" : "text-zinc-400"
                    }`}
                  >
                    {game.status}
                  </span>
                  <span className="text-zinc-500">{game.last_played ?? "-"}</span>
                </div>

                <h3 className="line-clamp-1 text-xs font-semibold leading-4 text-stone-100">
                  {game.title}
                </h3>

                <span className="text-xs text-lime-300">
                  {renderStars(game.rating)}
                </span>

                <p className="text-xs text-zinc-400">
                  {game.total_hours} hrs total · {game.recent_hours} hrs recently
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <p className="text-xs text-zinc-500">
        {recentTwoWeeksHours} played in the last 2 weeks · Playtime imported from
        Steam
      </p>
    </section>
  );
}