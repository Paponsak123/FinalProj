"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowUpRight, BadgeCheck, Clock, Gamepad2, LoaderCircle, RefreshCw } from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { connectSteam, disconnectSteam, getSteamStatus, syncSteam } from "@/lib/api/steam";
import { formatNumber } from "@/lib/format";
import { STEAM_RETURN_PATH, steamLoginUrl } from "@/lib/steam";
import { getToken } from "@/lib/supabase/token";
import type { SteamStatus } from "@/types/steam";

dayjs.extend(relativeTime);

type Props = {
  // ค่า openid.* ใน URL ตอน Steam พากลับมาที่ /settings (เปิดหน้าปกติ = null)
  openid: Record<string, string> | null;
};

type Busy = "load" | "connect" | "sync" | "disconnect" | null;

const PRIVACY_URL = "https://steamcommunity.com/my/edit/settings";

function errorMessage(err: unknown, fallback: string) {
  return err instanceof ApiError ? err.message : fallback;
}

// การ์ด Connect Steam ในหน้า Settings
export function SteamConnect({ openid }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<SteamStatus | null>(null);
  const [busy, setBusy] = useState<Busy>(openid?.["openid.mode"] === "id_res" ? "connect" : "load");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const started = useRef(false); // กัน effect รันซ้ำตอน dev (Strict Mode) ไม่งั้นส่งผล login ไปตรวจ 2 รอบ

  // เปิดหน้า: ถ้า Steam เพิ่งพากลับมา ส่งผล login ไปให้ backend ตรวจ ไม่งั้นโหลดสถานะเฉย ๆ
  useEffect(() => {
    if (started.current) return;
    started.current = true;

    (async () => {
      try {
        const token = await getToken();
        const mode = openid?.["openid.mode"];

        if (mode === "id_res") {
          try {
            const result = await connectSteam(openid!, token);
            setStatus(result);
            setNotice(
              result.connected && result.is_private
                ? ""
                : "Steam connected. Your playtime is now synced.",
            );
            return;
          } catch (err) {
            setError(errorMessage(err, "Couldn’t connect Steam. Please try again."));
          }
        } else if (mode === "cancel") {
          setError("Steam sign-in was cancelled.");
        }

        setStatus(await getSteamStatus(token));
      } catch (err) {
        setError(errorMessage(err, "Couldn’t load your Steam connection."));
      } finally {
        setBusy(null);
        // ลบค่า openid.* ออกจาก URL (รีเฟรชแล้วจะได้ไม่ส่งซ้ำ)
        if (openid) router.replace(STEAM_RETURN_PATH, { scroll: false });
      }
    })();
  }, [openid, router]);

  function connect() {
    setBusy("connect");
    window.location.assign(steamLoginUrl(window.location.origin));
  }

  async function sync() {
    setBusy("sync");
    setError("");
    setNotice("");
    try {
      const result = await syncSteam(await getToken());
      setStatus(result);
      if (result.connected && !result.is_private) setNotice("Synced with Steam.");
    } catch (err) {
      setError(errorMessage(err, "Couldn’t sync with Steam."));
    } finally {
      setBusy(null);
    }
  }

  async function disconnect() {
    if (!window.confirm("Disconnect Steam? Imported playtime and Verified badges will be removed.")) {
      return;
    }
    setBusy("disconnect");
    setError("");
    setNotice("");
    try {
      await disconnectSteam(await getToken());
      setStatus({ connected: false });
      setNotice("Steam disconnected.");
    } catch (err) {
      setError(errorMessage(err, "Couldn’t disconnect Steam."));
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="flex flex-col gap-6 rounded-card border border-border bg-surface p-6 md:p-8">
      <div className="flex flex-col gap-2">
        <p className="text-[10px] font-semibold text-accent uppercase">Steam</p>
        <h2 className="font-display text-2xl">Connect your Steam account</h2>
        <p className="max-w-[560px] text-[13px] text-text-muted">
          Import your library and playtime. Reviews of games you’ve played get a ✓ Verified badge
          with hours from Steam, and your profile shows what you’ve played recently.
        </p>
      </div>

      {busy === "load" || busy === "connect" ? (
        <div className="flex items-center gap-2 text-[13px] text-text-muted">
          <LoaderCircle className="size-4 animate-spin" />
          {busy === "connect" ? "Connecting to Steam…" : "Loading…"}
        </div>
      ) : status?.connected ? (
        <Connected status={status} busy={busy} onSync={sync} onDisconnect={disconnect} />
      ) : status ? (
        <div className="flex flex-col items-start gap-3">
          <Button size="lg" onClick={connect} className="h-10 px-4">
            Sign in through Steam
          </Button>
          <p className="text-[11px] text-text-subtle">
            You sign in on steamcommunity.com. We only receive your public SteamID, never your
            password.
          </p>
        </div>
      ) : null}

      {notice && <p className="text-xs text-accent">{notice}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </section>
  );
}

type ConnectedProps = {
  status: Extract<SteamStatus, { connected: true }>;
  busy: Busy;
  onSync: () => void;
  onDisconnect: () => void;
};

function Connected({ status, busy, onSync, onDisconnect }: ConnectedProps) {
  const { profile } = status;
  const looksPrivate = status.is_private || status.game_count === 0;

  return (
    <div className="flex flex-col gap-6">
      {/* บัญชี Steam ที่เชื่อมอยู่ */}
      <div className="flex items-center gap-4">
        {profile?.avatar_url ? (
          <Image
            src={profile.avatar_url}
            alt=""
            width={56}
            height={56}
            className="size-14 rounded-sm"
          />
        ) : (
          <div className="flex size-14 items-center justify-center rounded-sm bg-bg">
            <Gamepad2 className="size-6 text-text-subtle" />
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <p className="flex items-center gap-1.5 text-base font-semibold">
            <span className="truncate">{profile?.name ?? "Steam account"}</span>
            <BadgeCheck className="size-4 shrink-0 text-accent" aria-label="Connected" />
          </p>
          <a
            href={profile?.profile_url ?? `https://steamcommunity.com/profiles/${status.steam_id}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs text-text-muted hover:text-text"
          >
            Steam profile <ArrowUpRight className="size-3" />
          </a>
        </div>
      </div>

      {/* สรุปจาก library */}
      <dl className="grid grid-cols-3 gap-3">
        <Stat label="Games in library" value={formatNumber(status.game_count)} />
        <Stat label="Hours played" value={formatNumber(status.total_hours)} />
        <Stat label="Last 2 weeks" value={`${formatNumber(status.recent_hours)} hrs`} />
      </dl>

      {looksPrivate && (
        <p className="rounded-sm bg-bg p-3 text-xs text-text-muted">
          Steam didn’t share any games. If you own games, set{" "}
          <span className="text-text">Game details</span> to <span className="text-text">Public</span>{" "}
          in your{" "}
          <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="text-accent underline">
            Steam privacy settings
          </a>
          , then press Sync now.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" size="lg" onClick={onSync} disabled={busy !== null} className="h-9 px-3">
          <RefreshCw className={busy === "sync" ? "animate-spin" : undefined} />
          {busy === "sync" ? "Syncing…" : "Sync now"}
        </Button>
        <Button
          variant="ghost"
          size="lg"
          onClick={onDisconnect}
          disabled={busy !== null}
          className="h-9 px-3 text-text-muted"
        >
          {busy === "disconnect" ? "Disconnecting…" : "Disconnect"}
        </Button>
        {status.steam_synced_at && (
          <span className="ml-auto flex items-center gap-1.5 text-[11px] text-text-subtle">
            <Clock className="size-3" />
            Synced {dayjs(status.steam_synced_at).fromNow()}
          </span>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-sm bg-bg p-3">
      <dt className="text-[10px] text-text-subtle uppercase">{label}</dt>
      <dd className="font-display text-xl">{value}</dd>
    </div>
  );
}
