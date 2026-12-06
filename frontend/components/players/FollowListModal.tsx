"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { API_URL } from "@/lib/api/client";

interface FollowUser {
  id: string;
  username: string;
  name: string;
  avatar: string | null;
  bio: string;
  is_following: boolean;
  is_self: boolean;
}

export function FollowListModal({
  username,
  initialTab,
  followersCount,
  followingCount,
  accessToken,
  isOwner,
  onClose,
  onOwnFollowingChange,
}: {
  username: string;
  initialTab: "followers" | "following";
  followersCount: number;
  followingCount: number;
  accessToken: string | null;
  isOwner: boolean;
  onClose: () => void;
  onOwnFollowingChange?: (delta: number) => void;
}) {
  const [activeTab, setActiveTab] = useState<"followers" | "following">(initialTab);
  const [users, setUsers] = useState<FollowUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingUser, setTogglingUser] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(`${API_URL}/api/players/${username}/${activeTab}`, {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!cancelled) {
          setUsers(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (!cancelled) setUsers([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [username, activeTab, accessToken]);

  const handleToggleFollow = async (target: FollowUser) => {
    if (togglingUser) return;
    setTogglingUser(target.username);

    try {
      const method = target.is_following ? "DELETE" : "POST";
      const res = await fetch(
        `${API_URL}/api/players/${target.username}/follow`,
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
        const nextFollowing = !target.is_following;
        setUsers((prev) =>
          prev.map((u) =>
            u.username === target.username
              ? { ...u, is_following: nextFollowing }
              : u
          )
        );
        if (isOwner && onOwnFollowingChange) {
          onOwnFollowingChange(nextFollowing ? 1 : -1);
        }
      }
    } finally {
      setTogglingUser(null);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-[10px] border border-gray-800 bg-zinc-900 text-stone-100 shadow-2xl"
      >
        {/* Header & Tabs */}
        <div className="flex items-center justify-between border-b border-gray-800 px-5 pt-4">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveTab("followers")}
              className={`relative pb-3.5 text-xs font-semibold transition ${
                activeTab === "followers"
                  ? "text-stone-100"
                  : "text-zinc-400 hover:text-stone-100"
              }`}
            >
              Followers{" "}
              <span className="ml-1 text-zinc-500">{followersCount}</span>
              {activeTab === "followers" && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-lime-300" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("following")}
              className={`relative pb-3.5 text-xs font-semibold transition ${
                activeTab === "following"
                  ? "text-stone-100"
                  : "text-zinc-400 hover:text-stone-100"
              }`}
            >
              Following{" "}
              <span className="ml-1 text-zinc-500">{followingCount}</span>
              {activeTab === "following" && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-lime-300" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="mb-3 flex h-7 w-7 items-center justify-center rounded-[5px] text-zinc-400 hover:bg-zinc-800 hover:text-stone-100"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto p-3">
          {loading ? (
            <div className="py-12 text-center text-xs text-zinc-500">
              Loading...
            </div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-400">
              {activeTab === "followers"
                ? "ยังไม่มีผู้ติดตาม"
                : "ยังไม่ได้ติดตามใคร"}
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 rounded-[8px] p-2.5 transition hover:bg-neutral-900/80"
                >
                  <Link
                    href={`/players/${u.username}`}
                    onClick={onClose}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <img
                      src={u.avatar || "https://placehold.co/40x40"}
                      alt={u.name}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-xs font-semibold text-stone-100 hover:text-lime-300">
                        {u.name}
                      </span>
                      <span className="truncate text-[11px] text-zinc-500">
                        @{u.username}
                      </span>
                      {u.bio && (
                        <span className="mt-0.5 truncate text-[11px] text-zinc-400">
                          {u.bio}
                        </span>
                      )}
                    </div>
                  </Link>

                  {!u.is_self && (
                    <button
                      type="button"
                      onClick={() => handleToggleFollow(u)}
                      disabled={togglingUser === u.username}
                      className={`h-8 shrink-0 rounded-[5px] border px-3 text-[11px] font-semibold transition ${
                        u.is_following
                          ? "border-gray-700 bg-zinc-800 text-lime-300 hover:border-zinc-500"
                          : "border-lime-300 bg-lime-300 text-stone-900 hover:bg-lime-200"
                      }`}
                    >
                      {u.is_following ? "Following" : "Follow"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}