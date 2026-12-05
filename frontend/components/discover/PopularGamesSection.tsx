import Link from "next/link";
import { PopularGame } from "@/types/discover";

export function PopularGamesSection({ games }: { games: PopularGame[] }) {
  return (
    <section className="flex flex-col gap-6 px-6 py-12 md:px-16">
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold tracking-wider text-lime-300">
            POPULAR THIS WEEK
          </span>
          <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-stone-100">
            Taking over our playtime
          </h2>
        </div>

        <Link
          href="/games"
          className="inline-flex items-center gap-2 pb-1 text-xs font-medium text-zinc-400 transition hover:text-stone-100"
        >
          <span>Explore all games</span>
          <span className="text-lime-300">→</span>
        </Link>
      </div>

      {games.length === 0 ? (
        <div className="rounded-[10px] border border-gray-800 bg-zinc-900 p-6 text-xs text-zinc-400">
          ยังไม่มีข้อมูลเกมในระบบ
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {games.map((game) => (
            <Link
              key={game.appid}
              href={`/games?game=${game.appid}`}
              className="group flex flex-col gap-2.5"
            >
              <div className="relative h-64 w-full overflow-hidden rounded-[5px] border border-white/10 transition duration-300 group-hover:border-lime-300/50">
                <img
                  src={game.cover_url || "https://placehold.co/199x264"}
                  alt={game.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/90" />

                <div className="absolute inset-x-3 bottom-4 text-center font-['Space_Grotesk'] text-xl font-bold uppercase leading-6 text-stone-100">
                  {game.short_title}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <h3 className="line-clamp-1 text-xs font-semibold text-stone-100 transition group-hover:text-lime-300">
                  {game.name}
                </h3>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500">
                      {game.release_year ?? "-"}
                    </span>
                    <span className="font-medium text-lime-300">
                      ★ {game.avg_rating ?? "-"}
                    </span>
                  </div>
                  <span className="text-zinc-500">
                    👁 {game.recent_players ?? game.review_count ?? 0}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}