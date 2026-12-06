"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { heroImage } from "@/lib/cover";
import { SpotlightGame } from "@/types/discover";

interface CurrentUser {
  username: string;
  displayName?: string | null;
}

const ROTATE_MS = 6000; // เปลี่ยนเกมทุก 6 วินาที

export function DiscoverHero({
  spotlights,
  user,
}: {
  spotlights: SpotlightGame[];
  user: CurrentUser | null;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = spotlights.length;
  const spotlight = spotlights[index] ?? null;

  // หมุนเกมอัตโนมัติ: หยุดตอนเอาเมาส์ชี้, ตอนสลับไปแท็บอื่น และถ้าผู้ใช้ตั้งลดการเคลื่อนไหวไว้
  // (index เปลี่ยน = เริ่มนับใหม่ กดเลือกเกมเองแล้วจะได้ดูครบ 6 วินาที)
  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % count);
    }, ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [count, paused, index]);

  return (
    <>
      <section
        className="relative flex min-h-[558px] flex-col justify-between overflow-hidden px-6 pt-16 pb-9 md:px-16"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* วางรูปทุกเกมซ้อนกันแล้วค่อยๆ เฟด (โหลดรูปไว้ก่อน เปลี่ยนแล้วไม่กระพริบ)
            ใช้ภาพ library_hero (1920x620) ให้คมเต็มจอ ถ้าเกมไม่มีไฟล์นี้ค่อยใช้ header_url */}
        {count === 0 ? (
          <img
            src="https://placehold.co/1440x558"
            alt="Featured game"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          spotlights.map((game, i) => (
            <img
              key={game.appid}
              src={heroImage(game.appid)}
              alt={i === index ? game.name : ""}
              aria-hidden={i !== index}
              onError={(e) => {
                if (game.header_url && e.currentTarget.src !== game.header_url) {
                  e.currentTarget.src = game.header_url;
                }
              }}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
                i === index ? "opacity-100" : "opacity-0"
              }`}
            />
          ))
        )}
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
              {user ? (
                <>
                  <Link
                    href={`/players/${user.username}`}
                    className="inline-flex h-11 items-center gap-3 rounded-[5px] bg-lime-300 px-5 text-sm font-semibold text-stone-900 transition hover:bg-lime-200"
                  >
                    <span>Open your journal</span>
                    <span>→</span>
                  </Link>
                  <p className="text-xs font-medium text-zinc-400">
                    Signed in as{" "}
                    <span className="text-stone-100">
                      {user.displayName ?? user.username}
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="inline-flex h-11 items-center gap-3 rounded-[5px] bg-lime-300 px-5 text-sm font-semibold text-stone-900 transition hover:bg-lime-200"
                  >
                    <span>Sign up</span>
                    <span>→</span>
                  </Link>
                  <p className="text-xs font-medium text-stone-100">
                    or{" "}
                    <Link
                      href="/signin"
                      className="underline hover:text-lime-300"
                    >
                      sign in
                    </Link>{" "}
                    if you have an account
                  </p>
                </>
              )}
            </div>

            <div className="inline-flex items-center gap-2 text-xs">
              <span className="text-lime-300">★★★★★</span>
              <span className="text-zinc-400">
                Your next great game is already in someone’s Steam library.
              </span>
            </div>
          </div>

          {/* Right Spotlight */}
          {spotlight && (
            <div key={spotlight.appid} className="flex w-full max-w-sm animate-in flex-col gap-2 fade-in duration-700 motion-reduce:animate-none">
              <div className="inline-flex items-center gap-2">
                <span className="h-0.5 w-6 bg-lime-300" />
                <span className="text-[10px] font-semibold tracking-wider text-lime-300">
                  IN THE SPOTLIGHT
                </span>
              </div>
              <h2 className="font-['Space_Grotesk'] text-2xl font-medium text-stone-100">
                {spotlight.name}
              </h2>
              <div className="inline-flex items-center gap-3 text-xs">
                <span className="font-semibold text-lime-300">
                  ★ {spotlight.avg_rating ?? "-"}
                </span>
                <span className="text-zinc-400">
                  {spotlight.release_year ?? ""} ·{" "}
                  {spotlight.genres?.[0] ?? "Game"} · {spotlight.review_count}{" "}
                  reviews
                </span>
              </div>

              {/* จุดเลือกเกม (กดเพื่อข้ามไปเกมนั้น) */}
              {count > 1 && (
                <div className="mt-2 flex items-center gap-2">
                  {spotlights.map((game, i) => (
                    <button
                      key={game.appid}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Show ${game.name}`}
                      aria-current={i === index ? "true" : undefined}
                      className={`h-1.5 rounded-full transition-all ${
                        i === index ? "w-6 bg-lime-300" : "w-1.5 bg-zinc-500 hover:bg-zinc-300"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 3 Feature Highlights */}
      <section className="grid grid-cols-1 gap-8 border-b border-gray-800 px-6 py-6 md:grid-cols-3 md:px-16 lg:gap-12">
        <div className="flex items-center gap-3.5">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center text-lime-300">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-xs font-semibold text-stone-100">
              Your Steam history, imported.
            </h3>
            <p className="text-xs text-zinc-400">
              Bring in your Steam library and start reviewing the games you already own.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center text-lime-300">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-xs font-semibold text-stone-100">
              Discover games from real players.
            </h3>
            <p className="text-xs text-zinc-400">
              Find recommendations backed by Steam playtime and community reviews.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center text-lime-300">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-xs font-semibold text-stone-100">
              Favorites from your Steam shelf.
            </h3>
            <p className="text-xs text-zinc-400">
              Keep favorite games, reviews, and Steam-backed recommendations in one place.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}