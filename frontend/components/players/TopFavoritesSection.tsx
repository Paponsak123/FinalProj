"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FavoriteGame } from "@/types/player";
import { API_URL } from "@/lib/api/client";

interface GameSearchItem {
  appid: number;
  name: string;
  year: number | null;
  image: string | null;
  avg_rating: string | null;
}

export function TopFavoritesSection({
  initialGames,
  isOwner,
  accessToken,
}: {
  initialGames: FavoriteGame[];
  isOwner: boolean;
  accessToken: string | null;
}) {
  const router = useRouter();
  const [games, setGames] = useState<FavoriteGame[]>(initialGames);
  const [removingPos, setRemovingPos] = useState<number | null>(null);

  // Modal สำหรับกด + เลือกเกมเพิ่ม
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GameSearchItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [savingAppId, setSavingAppId] = useState<number | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const slots = [1, 2, 3, 4, 5];
  const favoritedAppIds = new Set(games.map((g) => g.appid));

  useEffect(() => {
    if (activeSlot === null) return;

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `${API_URL}/api/players/games/search?q=${encodeURIComponent(
            searchQuery
          )}`
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.error("Search games failed:", err);
      } finally {
        setSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [activeSlot, searchQuery]);

  const handleOpenPicker = (slot: number) => {
    setActiveSlot(slot);
    setSearchQuery("");
    setModalError(null);
  };

  const handleSelectGame = async (appid: number) => {
    if (activeSlot === null || savingAppId !== null) return;
    setSavingAppId(appid);
    setModalError(null);

    try {
      const res = await fetch(
        `${API_URL}/api/players/me/favorites/${activeSlot}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          credentials: "include",
          body: JSON.stringify({ appid }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || "เพิ่มเกมโปรดไม่สำเร็จ");
        return;
      }

      setGames((prev) =>
        [...prev.filter((g) => g.position !== activeSlot), data].sort(
          (a, b) => a.position - b.position
        )
      );
      setActiveSlot(null);
      router.refresh();
    } catch {
      setModalError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSavingAppId(null);
    }
  };

  const handleRemove = async (position: number) => {
    if (removingPos !== null) return;
    setRemovingPos(position);
    try {
      const res = await fetch(
        `${API_URL}/api/players/me/favorites/${position}`,
        {
          method: "DELETE",
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
          credentials: "include",
        }
      );
      if (res.ok) {
        setGames((prev) => prev.filter((g) => g.position !== position));
        router.refresh();
      }
    } catch (error) {
      console.error("Remove favorite error:", error);
    } finally {
      setRemovingPos(null);
    }
  };

  return (
    <section className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold tracking-wider text-lime-300">
            TOP 5 FAVORITE GAMES
          </span>
          <h2 className="font-['Space_Grotesk'] text-2xl font-bold text-stone-100">
            The games that shaped my taste
          </h2>
        </div>

        <span className="text-xs text-zinc-500">
          {games.length}/5 selected
        </span>
      </div>

      {/* 5 Slots Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {slots.map((slot) => {
          const game = games.find((g) => g.position === slot);

          // 1. ช่องที่มีเกมแล้ว (โชว์อย่างเดียว กดแล้วไม่ไปหน้าอื่น)
          if (game) {
            return (
              <div key={slot} className="flex flex-col gap-2 select-none">
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[8px] border border-white/10 bg-zinc-900">
                  <img
                    src={game.image || "https://placehold.co/300x450"}
                    alt={game.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/85" />

                  {/* Rank Badge */}
                  <span className="pointer-events-none absolute top-2.5 left-2.5 rounded bg-neutral-900/80 px-2 py-0.5 font-['Space_Grotesk'] text-xs font-bold text-lime-300">
                    {game.rank}
                  </span>

                  {/* ปุ่มวงกลม X มุมขวาบนสำหรับเจ้าของโปรไฟล์ */}
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => handleRemove(slot)}
                      disabled={removingPos === slot}
                      aria-label={`Remove ${game.title}`}
                      title="Remove from Top 5"
                      className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-sm font-bold text-neutral-900 shadow-lg transition hover:scale-105 hover:bg-red-500 hover:text-white disabled:opacity-50"
                    >
                      ✕
                    </button>
                  )}

                  <div className="pointer-events-none absolute inset-x-3 bottom-3">
                    <h3 className="line-clamp-2 font-['Space_Grotesk'] text-sm font-bold leading-snug text-stone-100">
                      {game.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center justify-between px-0.5 text-xs">
                  <span className="text-zinc-500">{game.year ?? "-"}</span>
                  <span className="font-medium text-lime-300">
                    ★ {game.rating}
                  </span>
                </div>
              </div>
            );
          }

          // 2. ช่องที่ยังว่าง (การ์ดมีเครื่องหมาย + จางๆ ตรงกลาง)
          return (
            <div key={slot} className="flex flex-col gap-2">
              {isOwner ? (
                <button
                  type="button"
                  onClick={() => handleOpenPicker(slot)}
                  aria-label={`Add favorite game #${slot}`}
                  className="group relative flex aspect-[2/3] w-full flex-col items-center justify-center rounded-[8px] border border-dashed border-zinc-700/80 bg-zinc-800/40 transition hover:border-lime-300/70 hover:bg-zinc-800/80"
                >
                  <span className="absolute top-2.5 left-2.5 font-['Space_Grotesk'] text-xs font-semibold text-zinc-600 group-hover:text-lime-300/80">
                    0{slot}
                  </span>
                  <span className="text-4xl font-light text-zinc-500 transition group-hover:scale-110 group-hover:text-lime-300">
                    +
                  </span>
                </button>
              ) : (
                <div className="relative flex aspect-[2/3] w-full items-center justify-center rounded-[8px] border border-gray-800/80 bg-zinc-900/50">
                  <span className="absolute top-2.5 left-2.5 font-['Space_Grotesk'] text-xs font-semibold text-zinc-700">
                    0{slot}
                  </span>
                  <span className="text-2xl font-light text-zinc-700">—</span>
                </div>
              )}

              <div className="flex items-center justify-between px-0.5 text-xs">
                <span className="text-zinc-600">Empty slot</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal ค้นหาและเลือกเกมเข้า Top 5 */}
      {activeSlot !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-[10px] border border-gray-800 bg-zinc-900 p-6 text-stone-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-4">
              <div>
                <span className="text-[10px] font-semibold tracking-wider text-lime-300">
                  SLOT 0{activeSlot}
                </span>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold">
                  Choose a favorite game
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSlot(null)}
                className="text-sm text-zinc-400 hover:text-stone-100"
              >
                ✕
              </button>
            </div>

            {/* Search Input */}
            <div className="mt-4">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="พิมพ์ชื่อเกมเพื่อค้นหา..."
                className="h-11 w-full rounded-[5px] border border-gray-800 bg-neutral-900 px-3.5 text-xs text-stone-100 placeholder:text-zinc-500 focus:border-lime-300 focus:outline-none"
              />
            </div>

            {modalError && (
              <div className="mt-3 rounded-[5px] border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs text-red-400">
                {modalError}
              </div>
            )}

            {/* Search Results List */}
            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              {searching ? (
                <div className="py-10 text-center text-xs text-zinc-400">
                  กำลังค้นหาเกม...
                </div>
              ) : searchResults.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500">
                  ไม่พบเกมที่ค้นหา
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {searchResults.map((item) => {
                    const alreadyAdded = favoritedAppIds.has(item.appid);
                    return (
                      <button
                        key={item.appid}
                        type="button"
                        disabled={alreadyAdded || savingAppId !== null}
                        onClick={() => handleSelectGame(item.appid)}
                        className="flex items-center justify-between gap-3 rounded-[6px] border border-gray-800/80 bg-neutral-900/80 p-2.5 text-left transition hover:border-lime-300/60 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <img
                            src={item.image || "https://placehold.co/48x64"}
                            alt={item.name}
                            className="h-14 w-10 shrink-0 rounded-[4px] object-cover"
                          />
                          <div className="flex flex-col overflow-hidden">
                            <span className="truncate text-xs font-semibold text-stone-100">
                              {item.name}
                            </span>
                            <span className="text-[11px] text-zinc-500">
                              {item.year ?? "-"} · ★ {item.avg_rating ?? "-"}
                            </span>
                          </div>
                        </div>

                        <span className="shrink-0 rounded bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-lime-300">
                          {alreadyAdded
                            ? "Added"
                            : savingAppId === item.appid
                            ? "Saving..."
                            : "+ Select"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}