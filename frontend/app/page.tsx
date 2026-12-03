// หน้า Discover (หน้าแรก "/" เข้าได้โดยไม่ต้อง login)
import Link from "next/link";

const popularGames = [
  {
    id: 1,
    shortTitle: "EXPEDITION 33",
    title: "Clair Obscur: Expedition 33",
    year: "2025",
    rating: "4.8",
    plays: "12.4k",
    image: "https://placehold.co/199x264",
  },
  {
    id: 2,
    shortTitle: "HADES II",
    title: "Hades II",
    year: "2025",
    rating: "4.6",
    plays: "8.2k",
    image: "https://placehold.co/199x264",
  },
  {
    id: 3,
    shortTitle: "HOLLOW KNIGHT",
    title: "Hollow Knight",
    year: "2017",
    rating: "4.5",
    plays: "6.9k",
    image: "https://placehold.co/199x264",
  },
  {
    id: 4,
    shortTitle: "ELDEN RING",
    title: "Elden Ring",
    year: "2022",
    rating: "4.7",
    plays: "5.8k",
    image: "https://placehold.co/199x264",
  },
  {
    id: 5,
    shortTitle: "DISCO ELYSIUM",
    title: "Disco Elysium",
    year: "2019",
    rating: "4.6",
    plays: "4.3k",
    image: "https://placehold.co/199x264",
  },
  {
    id: 6,
    shortTitle: "CYBERPUNK 2077",
    title: "Cyberpunk 2077",
    year: "2020",
    rating: "4.2",
    plays: "3.7k",
    image: "https://placehold.co/199x264",
  },
];

const communityReviews = [
  {
    id: 1,
    user: "milo.exe",
    avatar: "https://placehold.co/24x24",
    hours: "38.4 hrs",
    timeAgo: "2 hours ago",
    game: "Disco Elysium",
    coverText: "DISCO ELYSIUM",
    year: "2019",
    cover: "https://placehold.co/108x158",
    content:
      "Came for a detective story. Stayed for an existential crisis and a deeply unhealthy attachment to Kim Kitsuragi. Nothing else writes quite like this.",
    likes: 248,
    comments: 32,
  },
  {
    id: 2,
    user: "pixelpoet",
    avatar: "https://placehold.co/24x24",
    hours: "56.8 hrs",
    timeAgo: "4 hours ago",
    game: "Hollow Knight",
    coverText: "HOLLOW KNIGHT",
    year: "2017",
    cover: "https://placehold.co/108x158",
    content:
      "Somewhere between getting lost and finding my way, Hallownest became home. A tiny knight, a very big world, and a soundtrack I’ll carry forever.",
    likes: 186,
    comments: 24,
  },
];

export default function HomePage() {
  return (
    <main className="w-full flex-1 bg-neutral-900 text-stone-100">
      <div className="mx-auto w-full max-w-[1440px]">
        {/* Hero Section */}
        <section className="relative flex min-h-[558px] flex-col justify-between px-6 pt-16 pb-9 md:px-16">
          <img
            src="https://placehold.co/1440x558"
            alt="Clair Obscur: Expedition 33"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-900/95 via-neutral-900/75 to-neutral-900/5" />
          <div className="absolute inset-0 bg-gradient-to-b from-neutral-900/0 to-neutral-900/95" />

          <div className="relative z-10 flex w-full flex-1 flex-col justify-between gap-10 lg:flex-row lg:items-end">
            {/* Left Copy */}
            <div className="flex max-w-[650px] flex-col items-start gap-6">
              <div className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-lime-300" />
                <span className="text-xs font-semibold tracking-wider text-lime-300">
                  FOR THE LOVE OF THE GAME
                </span>
              </div>

              <h1 className="font-['Space_Grotesk'] text-4xl font-bold leading-tight text-stone-100 sm:text-6xl sm:leading-[68.64px]">
                Great games.
                <br />
                Your Steam history, in one place.
              </h1>

              <p className="max-w-[475px] text-base leading-7 text-zinc-400">
                Bring your Steam library in and turn your play history into a
                journal of reviews, favorites, and recommendations.
              </p>

              <div className="flex flex-wrap items-center gap-5">
                <Link
                  href="/signup"
                  className="inline-flex h-11 items-center gap-3 rounded-[5px] bg-lime-300 px-5 text-sm font-semibold text-stone-900 transition hover:bg-lime-200"
                >
                  <span>Sign up</span>
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                    />
                  </svg>
                </Link>

                <p className="text-xs font-medium text-stone-100">
                  or{" "}
                  <Link href="/signin" className="underline hover:text-lime-300">
                    sign in
                  </Link>{" "}
                  if you have an account
                </p>
              </div>

              <div className="inline-flex items-center gap-2 text-xs">
                <span className="text-lime-300">★★★★★</span>
                <span className="text-zinc-400">
                  Your next great game is already in someone’s Steam library.
                </span>
              </div>
            </div>

            {/* Right Spotlight */}
            <div className="flex w-full max-w-sm flex-col gap-2">
              <div className="inline-flex items-center gap-2">
                <span className="h-0.5 w-6 bg-lime-300" />
                <span className="text-[10px] font-semibold tracking-wider text-lime-300">
                  IN THE SPOTLIGHT
                </span>
              </div>
              <h2 className="font-['Space_Grotesk'] text-2xl font-medium text-stone-100">
                Clair Obscur: Expedition 33
              </h2>
              <div className="inline-flex items-center gap-3 text-xs">
                <span className="font-semibold text-lime-300">★ 4.8</span>
                <span className="text-zinc-400">
                  2025 · RPG · 24.8k reviews
                </span>
                <span className="text-stone-100">↗</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Feature Highlights */}
        <section className="grid grid-cols-1 gap-8 border-b border-gray-800 px-6 py-6 md:grid-cols-3 md:px-16 lg:gap-12">
          <div className="flex items-center gap-3.5">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center text-lime-300">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.7}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
                />
              </svg>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-xs font-semibold text-stone-100">
                Your Steam history, imported.
              </h3>
              <p className="text-xs text-zinc-400">
                Bring in your Steam library and start reviewing the games you
                already own.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center text-lime-300">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.7}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
                />
              </svg>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-xs font-semibold text-stone-100">
                Discover games from real players.
              </h3>
              <p className="text-xs text-zinc-400">
                Find recommendations backed by Steam playtime and community
                reviews.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center text-lime-300">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.7}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z"
                />
              </svg>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-xs font-semibold text-stone-100">
                Favorites from your Steam shelf.
              </h3>
              <p className="text-xs text-zinc-400">
                Keep favorite games, reviews, and Steam-backed recommendations
                in one place.
              </p>
            </div>
          </div>
        </section>

        {/* Popular This Week */}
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

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
            {popularGames.map((game) => (
              <div key={game.id} className="group flex flex-col gap-2.5">
                <div className="relative h-64 w-full overflow-hidden rounded-[5px] border border-white/10">
                  <img
                    src={game.image}
                    alt={game.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/90" />

                  <button
                    type="button"
                    aria-label="Bookmark game"
                    className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-[5px] border border-white/20 bg-neutral-900/80 text-stone-100 transition hover:border-lime-300 hover:text-lime-300"
                  >
                    +
                  </button>

                  <div className="absolute inset-x-3 bottom-4 text-center font-['Space_Grotesk'] text-xl font-bold uppercase leading-6 text-stone-100">
                    {game.shortTitle}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="line-clamp-1 text-xs font-semibold text-stone-100">
                    {game.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-500">{game.year}</span>
                      <span className="font-medium text-lime-300">
                        ★ {game.rating}
                      </span>
                    </div>
                    <span className="text-zinc-500">👁 {game.plays}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* From The Community */}
        <section className="flex flex-col gap-6 px-6 pt-2 pb-12 md:px-16">
          <div className="flex items-end justify-between">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wider text-lime-300">
                FROM THE COMMUNITY
              </span>
              <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-stone-100">
                Good games start conversations.
              </h2>
            </div>

            <Link
              href="/reviews"
              className="inline-flex items-center gap-2 pb-1 text-xs font-medium text-zinc-400 transition hover:text-stone-100"
            >
              <span>Read more reviews</span>
              <span className="text-lime-300">→</span>
            </Link>
          </div>

          <div className="flex flex-col gap-7 lg:flex-row lg:items-start">
            {/* Reviews List */}
            <div className="flex flex-1 flex-col gap-4">
              {communityReviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col gap-5 rounded-[10px] border border-gray-800 bg-zinc-900 p-5 sm:flex-row sm:items-center"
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
                        <span className="text-zinc-500">reviewed</span>
                        <span className="text-zinc-500">{review.hours}</span>
                      </div>
                      <span className="text-zinc-500">{review.timeAgo}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-2">
                        <h3 className="font-['Space_Grotesk'] text-xl font-medium text-stone-100">
                          {review.game}
                        </h3>
                        <span className="text-xs text-zinc-500">
                          {review.year}
                        </span>
                      </div>
                      <span className="text-sm text-lime-300">★★★★★</span>
                    </div>

                    <p className="text-xs leading-5 text-zinc-400">
                      {review.content}
                    </p>

                    <div className="flex items-center gap-5 text-xs">
                      <span className="text-zinc-400">♥ {review.likes}</span>
                      <span className="text-zinc-400">
                        💬 {review.comments}
                      </span>
                      <Link
                        href="/reviews"
                        className="font-medium text-stone-100 hover:text-lime-300"
                      >
                        Read full review ↗
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Featured Player Card */}
            <aside className="flex w-full flex-col gap-5 rounded-[10px] border border-gray-800 bg-zinc-900 p-6 lg:w-96">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-wider text-lime-300">
                  A SHELF SAYS A LOT
                </span>
                <span className="text-xs text-zinc-400">•••</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="https://placehold.co/44x44"
                    alt="Juniper"
                    className="h-11 w-11 rounded-full"
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-base font-semibold text-stone-100">
                      Juniper
                    </span>
                    <span className="text-xs text-zinc-500">
                      @juniperplays · Game journal
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="h-7 rounded-[5px] bg-neutral-800 px-3 text-xs font-semibold text-lime-300 transition hover:bg-neutral-700"
                >
                  Follow +
                </button>
              </div>

              <p className="text-xs text-zinc-400">
                Side quests are the main quest. 🌱
              </p>

              <div className="flex items-start gap-7">
                <div className="flex flex-col gap-1">
                  <span className="font-['Space_Grotesk'] text-xl text-stone-100">
                    142
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    games played
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-['Space_Grotesk'] text-xl text-stone-100">
                    68
                  </span>
                  <span className="text-[10px] text-zinc-500">reviews</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-['Space_Grotesk'] text-xl text-stone-100">
                    1.2k
                  </span>
                  <span className="text-[10px] text-zinc-500">followers</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <span className="text-[10px] font-medium tracking-wider text-zinc-400">
                  ★ FOUR ALL-TIME FAVORITES
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="h-28 overflow-hidden rounded-[5px] border border-white/10"
                    >
                      <img
                        src="https://placehold.co/87x112"
                        alt={`Favorite ${item}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs text-zinc-400">
                Your games. Your taste. Your little corner of the internet.
              </p>
            </aside>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-800/60 px-6 py-8 md:px-16">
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
