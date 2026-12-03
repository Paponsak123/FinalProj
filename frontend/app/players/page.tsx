import Link from "next/link";

const playerProfile = {
  name: "Juniper",
  username: "@juniperplays",
  avatar: "https://placehold.co/120x120",
  banner: "https://placehold.co/1440x355",
  bannerCaption: "Worlds worth getting lost in",
  bio: "Side quests are the main quest. 🌱",
  joined: "Joined March 2024",
  steamUrl: "https://steamcommunity.com",
  stats: {
    gamesPlayed: 142,
    reviews: 68,
    followers: "1.2k",
    following: 284,
  },
};

const topFavoriteGames = [
  {
    rank: "01",
    shortTitle: "ELDEN RING",
    title: "Elden Ring",
    year: "2022",
    rating: "5.0",
    hours: "218.6 hrs",
    image: "https://placehold.co/243x310",
    editable: true,
  },
  {
    rank: "02",
    shortTitle: "HOLLOW KNIGHT",
    title: "Hollow Knight",
    year: "2017",
    rating: "5.0",
    hours: "96.4 hrs",
    image: "https://placehold.co/243x310",
    editable: false,
  },
  {
    rank: "03",
    shortTitle: "DISCO ELYSIUM",
    title: "Disco Elysium",
    year: "2019",
    rating: "5.0",
    hours: "58.7 hrs",
    image: "https://placehold.co/243x310",
    editable: false,
  },
  {
    rank: "04",
    shortTitle: "HADES II",
    title: "Hades II",
    year: "2025",
    rating: "5.0",
    hours: "112.8 hrs",
    image: "https://placehold.co/243x310",
    editable: false,
  },
  {
    rank: "05",
    shortTitle: "EXPEDITION 33",
    title: "Clair Obscur: Expedition 33",
    year: "2025",
    rating: "5.0",
    hours: "64.2 hrs",
    image: "https://placehold.co/243x310",
    editable: false,
  },
];

const recentlyPlayedGames = [
  {
    id: 1,
    title: "Hades II",
    status: "Playing",
    isActive: true,
    lastPlayed: "Today",
    stars: "★★★★★",
    totalHours: "112.8 hrs total",
    recentHours: "12.4 hrs recently",
    image: "https://placehold.co/82x122",
  },
  {
    id: 2,
    title: "Clair Obscur: Expedition 33",
    status: "Completed",
    isActive: false,
    lastPlayed: "18 Oct",
    stars: "★★★★★",
    totalHours: "64.2 hrs total",
    recentHours: "18.6 hrs recently",
    image: "https://placehold.co/82x122",
  },
  {
    id: 3,
    title: "Cyberpunk 2077",
    status: "Playing",
    isActive: true,
    lastPlayed: "16 Oct",
    stars: "★★★★☆",
    totalHours: "86.3 hrs total",
    recentHours: "6.2 hrs recently",
    image: "https://placehold.co/82x122",
  },
  {
    id: 4,
    title: "Elden Ring",
    status: "Replaying",
    isActive: false,
    lastPlayed: "14 Oct",
    stars: "★★★★★",
    totalHours: "218.6 hrs total",
    recentHours: "4.8 hrs recently",
    image: "https://placehold.co/82x122",
  },
  {
    id: 5,
    title: "Hollow Knight",
    status: "Replaying",
    isActive: false,
    lastPlayed: "12 Oct",
    stars: "★★★★★",
    totalHours: "96.4 hrs total",
    recentHours: "3.1 hrs recently",
    image: "https://placehold.co/82x122",
  },
  {
    id: 6,
    title: "Disco Elysium",
    status: "Completed",
    isActive: false,
    lastPlayed: "8 Oct",
    stars: "★★★★★",
    totalHours: "58.7 hrs total",
    recentHours: "2.3 hrs recently",
    image: "https://placehold.co/82x122",
  },
];

const recentReviews = [
  {
    id: 1,
    user: "juniperplays",
    avatar: "https://placehold.co/25x25",
    hours: "64.2 hrs",
    date: "18 Oct",
    game: "Clair Obscur: Expedition 33",
    coverText: "EXPEDITION 33",
    year: "2025",
    cover: "https://placehold.co/108x154",
    content:
      "Some games stay in your library. This one stays with you. Every parry feels like a heartbeat, every quiet moment like a painting you could walk into. I finished it, and immediately wanted to start again.",
    likes: "1.2k",
    comments: 86,
  },
  {
    id: 2,
    user: "juniperplays",
    avatar: "https://placehold.co/25x25",
    hours: "112.8 hrs",
    date: "10 Oct",
    game: "Hades II",
    coverText: "HADES II",
    year: "2025",
    cover: "https://placehold.co/108x154",
    content:
      "I came back for the combat and stayed for everyone at the Crossroads. Every failed run gives me another reason to try again. A little stronger, a little wiser, and absolutely not going to bed yet.",
    likes: "348",
    comments: 24,
  },
];

export default function PlayerProfilePage() {
  return (
    <main className="w-full flex-1 bg-neutral-900 text-stone-100">
      <div className="mx-auto w-full max-w-[1440px]">
        {/* Profile Hero & Banner */}
        <section className="relative flex flex-col justify-end gap-6 px-6 pt-56 pb-8 md:px-16">
          {/* Background Banner */}
          <div className="absolute inset-x-0 top-0 h-96 overflow-hidden">
            <img
              src={playerProfile.banner}
              alt="Profile banner"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-neutral-900/10 via-neutral-900/25 to-neutral-900" />
          </div>

          {/* Banner Caption Badge */}
          <div className="absolute top-6 right-6 z-10 inline-flex items-center gap-1.5 rounded-[5px] bg-neutral-900/70 px-2.5 py-1.5 text-[10px] text-stone-100 backdrop-blur-sm md:right-16">
            <span>🖼</span>
            <span>{playerProfile.bannerCaption}</span>
          </div>

          {/* Avatar, Name & Action Buttons */}
          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="flex items-center gap-6">
              <img
                src={playerProfile.avatar}
                alt={playerProfile.name}
                className="h-28 w-28 shrink-0 rounded-full border-[5px] border-neutral-900 object-cover"
              />
              <div className="flex flex-col gap-1.5">
                <div className="inline-flex items-center gap-1.5">
                  <span className="h-[5px] w-[5px] rounded-full bg-lime-300" />
                  <span className="text-[10px] font-semibold tracking-wider text-lime-300">
                    A PLAYER’S JOURNAL
                  </span>
                </div>
                <h1 className="font-['Space_Grotesk'] text-4xl font-bold leading-tight text-stone-100 sm:text-5xl">
                  {playerProfile.name}
                </h1>
                <span className="text-sm text-zinc-400">
                  {playerProfile.username}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pb-1.5">
              <button
                type="button"
                className="inline-flex h-11 items-center gap-2 rounded-[5px] border border-lime-300 bg-lime-300 px-4 text-xs font-semibold text-stone-900 transition hover:bg-lime-200"
              >
                <span>+</span>
                <span>Follow {playerProfile.name}</span>
              </button>
              <button
                type="button"
                className="inline-flex h-11 items-center gap-2 rounded-[5px] border border-gray-800 bg-zinc-900 px-4 text-xs font-semibold text-stone-100 transition hover:border-zinc-600"
              >
                <span>↗</span>
                <span>Share profile</span>
              </button>
            </div>
          </div>

          {/* Bio & Stats */}
          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-3">
              <p className="text-base text-stone-100">{playerProfile.bio}</p>
              <div className="flex items-center gap-4 text-xs">
                <span className="text-zinc-500">{playerProfile.joined}</span>
                <a
                  href={playerProfile.steamUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-400 transition hover:text-stone-100"
                >
                  Steam profile ↗
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-start gap-9">
              <div className="flex flex-col gap-1">
                <span className="font-['Space_Grotesk'] text-2xl text-stone-100">
                  {playerProfile.stats.gamesPlayed}
                </span>
                <span className="text-xs text-zinc-500">games played</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-['Space_Grotesk'] text-2xl text-stone-100">
                  {playerProfile.stats.reviews}
                </span>
                <span className="text-xs text-zinc-500">reviews</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-['Space_Grotesk'] text-2xl text-stone-100">
                  {playerProfile.stats.followers}
                </span>
                <span className="text-xs text-zinc-500">followers</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-['Space_Grotesk'] text-2xl text-stone-100">
                  {playerProfile.stats.following}
                </span>
                <span className="text-xs text-zinc-500">following</span>
              </div>
            </div>
          </div>
        </section>

        {/* Sub-Navigation Tabs */}
        <nav className="flex h-14 items-center gap-8 overflow-x-auto border-b border-gray-800 px-6 md:px-16">
          <button
            type="button"
            className="relative flex h-full shrink-0 items-center text-xs font-semibold text-stone-100"
          >
            <span>Overview</span>
            <span className="absolute inset-x-0 bottom-0 h-0.5 bg-lime-300" />
          </button>
          <button
            type="button"
            className="flex h-full shrink-0 items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-stone-100"
          >
            <span>Games</span>
            <span className="text-zinc-500">
              {playerProfile.stats.gamesPlayed}
            </span>
          </button>
          <button
            type="button"
            className="flex h-full shrink-0 items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-stone-100"
          >
            <span>Reviews</span>
            <span className="text-zinc-500">{playerProfile.stats.reviews}</span>
          </button>
          <button
            type="button"
            className="flex h-full shrink-0 items-center text-xs font-medium text-zinc-400 transition hover:text-stone-100"
          >
            Wishlist
          </button>
          <button
            type="button"
            className="flex h-full shrink-0 items-center text-xs font-medium text-zinc-400 transition hover:text-stone-100"
          >
            Settings
          </button>
        </nav>

        {/* Main Content */}
        <div className="flex flex-col gap-12 px-6 pt-11 pb-14 md:px-16">
          {/* Top 5 Favorite Games */}
          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-semibold tracking-wider text-lime-300">
                A SHELF SAYS A LOT
              </span>
              <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-stone-100">
                Top 5 favorite games
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
              {topFavoriteGames.map((game) => (
                <div key={game.rank} className="group flex flex-col gap-3">
                  <div className="relative h-80 w-full overflow-hidden rounded-[5px] border border-white/10">
                    <img
                      src={game.image}
                      alt={game.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/90" />

                    {/* Rank Badge */}
                    <div className="absolute top-3 left-3 flex h-7 w-7 items-center justify-center rounded-[5px] border border-white/20 bg-neutral-900/90 font-['Space_Grotesk'] text-sm font-bold text-lime-300">
                      {game.rank}
                    </div>

                    {/* Optional Remove Button */}
                    {game.editable && (
                      <button
                        type="button"
                        aria-label="Remove from top 5"
                        className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-[5px] border border-white/20 bg-neutral-900/90 font-['Space_Grotesk'] text-lg font-bold text-lime-300 transition hover:border-lime-300"
                      >
                        −
                      </button>
                    )}

                    {/* Cover Title */}
                    <div className="absolute inset-x-3 bottom-4 text-center font-['Space_Grotesk'] text-2xl font-bold uppercase leading-7 text-stone-100">
                      {game.shortTitle}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <h3 className="line-clamp-1 text-xs font-semibold text-stone-100">
                      {game.title}
                    </h3>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="text-zinc-500">{game.year}</span>
                        <span className="text-lime-300">★ {game.rating}</span>
                      </div>
                      <span className="text-zinc-500">{game.hours}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recently Played */}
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
                href="/players/juniperplays/games"
                className="inline-flex items-center gap-2 pb-1 text-xs text-zinc-400 transition hover:text-stone-100"
              >
                <span>All {playerProfile.stats.gamesPlayed} games</span>
                <span className="text-lime-300">→</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recentlyPlayedGames.map((game) => (
                <div
                  key={game.id}
                  className="flex items-start gap-4 rounded-[10px] border border-gray-800 bg-zinc-900 p-4 transition hover:border-zinc-700"
                >
                  <div className="relative h-32 w-20 shrink-0 overflow-hidden rounded-[5px] border border-white/10">
                    <img
                      src={game.image}
                      alt={game.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/90" />
                  </div>

                  <div className="flex flex-1 flex-col gap-2.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span
                        className={`font-medium ${
                          game.isActive ? "text-lime-300" : "text-zinc-400"
                        }`}
                      >
                        {game.status}
                      </span>
                      <span className="text-zinc-500">{game.lastPlayed}</span>
                    </div>

                    <h3 className="line-clamp-1 text-xs font-semibold leading-4 text-stone-100">
                      {game.title}
                    </h3>

                    <span className="text-xs text-lime-300">{game.stars}</span>

                    <p className="text-xs text-zinc-400">
                      {game.totalHours} · {game.recentHours}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-zinc-500">
              47.4 hours played in the last 2 weeks · Playtime imported from
              Steam
            </p>
          </section>

          {/* Recent Reviews */}
          <section className="flex flex-col gap-6">
            <div className="flex items-end justify-between">
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-semibold tracking-wider text-lime-300">
                  THOUGHTS AFTER THE CREDITS
                </span>
                <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-stone-100">
                  Recent reviews
                </h2>
              </div>

              <Link
                href="/players/juniperplays/reviews"
                className="inline-flex items-center gap-2 pb-1 text-xs text-zinc-400 transition hover:text-stone-100"
              >
                <span>All {playerProfile.stats.reviews} reviews</span>
                <span className="text-lime-300">→</span>
              </Link>
            </div>

            <div className="flex flex-col gap-4">
              {recentReviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col gap-5 rounded-[10px] border border-gray-800 bg-zinc-900 p-5 sm:flex-row sm:items-start"
                >
                  <div className="relative h-40 w-28 shrink-0 overflow-hidden rounded-[5px] border border-white/10">
                    <img
                      src={review.cover}
                      alt={review.game}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/90" />
                    <div className="absolute inset-x-2 bottom-2.5 text-center font-['Space_Grotesk'] text-sm font-bold uppercase leading-4 text-stone-100">
                      {review.coverText}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <img
                          src={review.avatar}
                          alt={review.user}
                          className="h-6 w-6 rounded-full"
                        />
                        <span className="font-semibold text-stone-100">
                          {review.user}
                        </span>
                        <span className="text-zinc-500">
                          reviewed · {review.hours}
                        </span>
                      </div>
                      <span className="text-zinc-500">{review.date}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-2.5">
                        <h3 className="font-['Space_Grotesk'] text-lg font-medium text-stone-100">
                          {review.game}
                        </h3>
                        <span className="text-xs text-zinc-500">
                          {review.year}
                        </span>
                      </div>
                      <span className="text-base text-lime-300">★★★★★</span>
                    </div>

                    <p className="text-xs leading-6 text-zinc-400">
                      {review.content}
                    </p>

                    <div className="flex items-center gap-4 text-xs">
                      <span className="text-zinc-400">♥ {review.likes}</span>
                      <span className="text-zinc-400">
                        💬 {review.comments}
                      </span>
                      <Link
                        href="/reviews"
                        className="text-stone-100 transition hover:text-lime-300"
                      >
                        Read full review ↗
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="border-t border-gray-800 px-6 py-8 md:px-16">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-block h-4 w-3.5 border-[3px] border-lime-300" />
                <span className="font-['Space_Grotesk'] text-2xl font-bold text-stone-100">
                  afterplay
                </span>
              </div>
              <p className="text-[10px] text-zinc-500">
                © 2026 Afterplay. Made for the players.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
              <Link href="/about" className="hover:text-stone-100">
                About
              </Link>
              <Link href="/guidelines" className="hover:text-stone-100">
                Community guidelines
              </Link>
              <Link href="/privacy" className="hover:text-stone-100">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-stone-100">
                Terms
              </Link>
            </div>

            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-zinc-400 hover:text-stone-100"
            >
              Find us on Discord ↗
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}