"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { PlayerProfile } from "@/types/player";
import { EditProfileModal, ImageUploadModal } from "./EditProfileModal";
import { FollowListModal } from "./FollowListModal";
import { API_URL } from "@/lib/api/client";

export function ProfileHero({
  profile,
  accessToken,
}: {
  profile: PlayerProfile;
  accessToken: string | null;
}) {
  const [followers, setFollowers] = useState(profile.stats.followers);
  const [followingCount, setFollowingCount] = useState(profile.stats.following);
  const [isFollowing, setIsFollowing] = useState(profile.is_following);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [imageModalMode, setImageModalMode] = useState<
    "avatar" | "banner" | null
  >(null);
  const [followModalTab, setFollowModalTab] = useState<
    "followers" | "following" | null
  >(null);

  const formatNumber = (num: number) =>
    num >= 1000 ? `${(num / 1000).toFixed(1)}k` : num.toString();

  const handleToggleFollow = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const method = isFollowing ? "DELETE" : "POST";
      const res = await fetch(
        `${API_URL}/api/players/${profile.username}/follow`,
        {
          method,
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
          credentials: "include",
        }
      );
      if (res.status === 401) {
        alert("กรุณาเข้าสู่ระบบก่อนกดติดตาม");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setFollowers(data.followers);
        setIsFollowing(data.following);
      }
    } catch (error) {
      console.error("Follow toggle error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <section className="relative flex flex-col justify-end gap-6 px-6 pt-56 pb-8 md:px-16">
        {/* Banner */}
        <div className="group/banner absolute inset-x-0 top-0 h-96 overflow-hidden bg-zinc-900">
          {profile.banner && (
            <img
              src={profile.banner}
              alt="Profile banner"
              className="h-full w-full object-cover"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-neutral-900/10 via-neutral-900/25 to-neutral-900" />

          {profile.is_owner && (
            <button
              type="button"
              onClick={() => setImageModalMode("banner")}
              aria-label="Edit banner"
              className="absolute top-6 right-6 z-20 inline-flex items-center gap-2 rounded-[6px] border border-white/15 bg-neutral-900/80 px-3.5 py-2 text-xs font-semibold text-stone-100 opacity-0 backdrop-blur-xs transition-all duration-200 group-hover/banner:opacity-100 hover:border-lime-300 hover:text-lime-300 focus-visible:opacity-100 md:right-16"
            >
              <Pencil className="size-3.5 text-lime-300" />
              <span>Edit banner</span>
            </button>
          )}
        </div>

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="flex items-center gap-6">
            {/* Avatar */}
            {profile.is_owner ? (
              <button
                type="button"
                onClick={() => setImageModalMode("avatar")}
                aria-label="Edit profile picture"
                className="group/avatar relative h-28 w-28 shrink-0 overflow-hidden rounded-full border-[5px] border-neutral-900 bg-zinc-800 focus:outline-none"
              >
                <img
                  src={profile.avatar || "https://placehold.co/120x120"}
                  alt={profile.name}
                  className="h-full w-full object-cover transition duration-200 group-hover/avatar:scale-105"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/60 opacity-0 transition-opacity duration-200 group-hover/avatar:opacity-100 group-focus-visible/avatar:opacity-100">
                  <Pencil className="size-5 text-lime-300" />
                  <span className="text-[10px] font-semibold text-stone-100">
                    Edit
                  </span>
                </div>
              </button>
            ) : (
              <img
                src={profile.avatar || "https://placehold.co/120x120"}
                alt={profile.name}
                className="h-28 w-28 shrink-0 rounded-full border-[5px] border-neutral-900 object-cover"
              />
            )}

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
            {profile.is_owner ? (
              <button
                type="button"
                onClick={() => setIsEditOpen(true)}
                className="inline-flex h-11 items-center gap-2 rounded-[5px] border border-lime-300 bg-lime-300 px-4 text-xs font-semibold text-stone-900 transition hover:bg-lime-200"
              >
                <span>✎</span>
                <span>Edit profile</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleToggleFollow}
                disabled={loading}
                className={`inline-flex h-11 items-center gap-2 rounded-[5px] border px-4 text-xs font-semibold transition ${
                  isFollowing
                    ? "border-gray-700 bg-zinc-800 text-lime-300 hover:border-zinc-500"
                    : "border-lime-300 bg-lime-300 text-stone-900 hover:bg-lime-200"
                }`}
              >
                <span>{isFollowing ? "✓" : "+"}</span>
                <span>
                  {isFollowing
                    ? `Following ${profile.name}`
                    : `Follow ${profile.name}`}
                </span>
              </button>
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

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-3">
            <p className="text-base text-stone-100">
              {profile.bio || "No bio yet."}
            </p>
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
            <button
              type="button"
              onClick={() => setFollowModalTab("followers")}
              className="group flex flex-col gap-1 text-left transition"
            >
              <span className="font-['Space_Grotesk'] text-2xl text-stone-100 transition group-hover:text-lime-300">
                {formatNumber(followers)}
              </span>
              <span className="text-xs text-zinc-500 transition group-hover:text-stone-300">
                followers
              </span>
            </button>
            <button
              type="button"
              onClick={() => setFollowModalTab("following")}
              className="group flex flex-col gap-1 text-left transition"
            >
              <span className="font-['Space_Grotesk'] text-2xl text-stone-100 transition group-hover:text-lime-300">
                {formatNumber(followingCount)}
              </span>
              <span className="text-xs text-zinc-500 transition group-hover:text-stone-300">
                following
              </span>
            </button>
          </div>
        </div>
      </section>

      {isEditOpen && (
        <EditProfileModal
          profile={profile}
          accessToken={accessToken}
          onClose={() => setIsEditOpen(false)}
        />
      )}

      {imageModalMode && (
        <ImageUploadModal
          mode={imageModalMode}
          profile={profile}
          accessToken={accessToken}
          onClose={() => setImageModalMode(null)}
        />
      )}

      {followModalTab && (
        <FollowListModal
          username={profile.username}
          initialTab={followModalTab}
          followersCount={followers}
          followingCount={followingCount}
          accessToken={accessToken}
          isOwner={profile.is_owner}
          onClose={() => setFollowModalTab(null)}
          onOwnFollowingChange={(delta) =>
            setFollowingCount((prev) => Math.max(0, prev + delta))
          }
        />
      )}
    </>
  );
}