"use client";

import { useState } from "react";
import Link from "next/link";
import { PlayerProfile } from "@/types/player";

export function ProfileHero({ profile }: { profile: PlayerProfile }) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative flex flex-col justify-end gap-6 px-6 pt-56 pb-8 md:px-16">
      {/* Banner */}
      <div className="absolute inset-x-0 top-0 h-96 overflow-hidden bg-zinc-900">
        {profile.banner && (
          <img
            src={profile.banner}
            alt="Profile banner"
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900/10 via-neutral-900/25 to-neutral-900" />
      </div>

      {/* Avatar, Name & Buttons */}
      <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="flex items-center gap-6">
          <img
            src={profile.avatar || "https://placehold.co/120x120"}
            alt={profile.name}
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
              {profile.name}
            </h1>
            <span className="text-sm text-zinc-400">@{profile.username}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 pb-1.5">
          {profile.is_owner && (
            <Link
              href="/settings"
              className="inline-flex h-11 items-center gap-2 rounded-[5px] border border-lime-300 bg-lime-300 px-4 text-xs font-semibold text-stone-900 transition hover:bg-lime-200"
            >
              <span>Edit profile</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-11 items-center gap-2 rounded-[5px] border border-gray-800 bg-zinc-900 px-4 text-xs font-semibold text-stone-100 transition hover:border-zinc-600"
          >
            <span>↗</span>
            <span>{copied ? "Copied link!" : "Share profile"}</span>
          </button>
        </div>
      </div>

      {/* Bio & Stats */}
      <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex flex-col gap-3">
          {profile.bio && (
            <p className="text-base text-stone-100">{profile.bio}</p>
          )}
          <div className="flex items-center gap-4 text-xs">
            <span className="text-zinc-500">{profile.joined}</span>
            {profile.steam_url && (
              <a
                href={profile.steam_url}
                target="_blank"
                rel="noreferrer"
                className="text-zinc-400 transition hover:text-stone-100"
              >
                Steam profile ↗
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-9">
          <div className="flex flex-col gap-1">
            <span className="font-['Space_Grotesk'] text-2xl text-stone-100">
              {profile.stats.games_played}
            </span>
            <span className="text-xs text-zinc-500">games played</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-['Space_Grotesk'] text-2xl text-stone-100">
              {profile.stats.reviews}
            </span>
            <span className="text-xs text-zinc-500">reviews</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-['Space_Grotesk'] text-2xl text-stone-100">
              {profile.stats.total_hours}
            </span>
            <span className="text-xs text-zinc-500">hours played</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-['Space_Grotesk'] text-2xl text-stone-100">
              {profile.stats.favorites}
            </span>
            <span className="text-xs text-zinc-500">favorites</span>
          </div>
        </div>
      </div>
    </section>
  );
}