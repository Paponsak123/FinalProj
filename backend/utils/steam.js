"use strict";

// ทุกอย่างที่คุยกับ Steam: ตรวจผล login (OpenID 2.0) และดึงข้อมูลจาก Steam Web API

const OPENID_ENDPOINT = "https://steamcommunity.com/openid/login";
const API_BASE = "https://api.steampowered.com";
const NONCE_MAX_AGE_MS = 10 * 60 * 1000; // ผล login จาก Steam ใช้ได้ภายใน 10 นาที

// error ที่บอกผู้ใช้ได้ตรง ๆ (route แปลงเป็น HTTP status)
class SteamError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function apiKey() {
  const key = process.env.STEAM_API_KEY;
  if (!key) throw new SteamError(500, "Server ยังไม่ได้ตั้ง STEAM_API_KEY");
  return key;
}

// ตรวจผล login ที่ Steam ส่งกลับมา แล้วคืน SteamID (17 หลัก)
// params = ค่า openid.* ทั้งหมดใน URL ตอน Steam พากลับมา
// returnTo = หน้าในเว็บเราที่ให้ Steam พากลับมา (ต้องตรงกัน กันการเอาผล login ของเว็บอื่นมาใช้)
async function verifyOpenId(params, returnTo) {
  if (!params || typeof params !== "object") {
    throw new SteamError(400, "ข้อมูลจาก Steam ไม่ครบ");
  }

  // เก็บเฉพาะ openid.* ที่เป็นข้อความ
  const fields = {};
  for (const [key, value] of Object.entries(params)) {
    if (key.startsWith("openid.") && typeof value === "string" && value.length <= 2000) {
      fields[key] = value;
    }
  }

  if (fields["openid.mode"] !== "id_res") {
    throw new SteamError(400, "ยังไม่ได้ login Steam");
  }
  if (fields["openid.op_endpoint"] !== OPENID_ENDPOINT) {
    throw new SteamError(400, "ข้อมูลไม่ได้มาจาก Steam");
  }
  if (!(fields["openid.return_to"] || "").startsWith(returnTo)) {
    throw new SteamError(400, "ผล login นี้ไม่ได้ทำให้เว็บนี้");
  }

  // Steam ต้องเซ็นรับรองค่าที่เราใช้ทั้งหมด
  const signed = (fields["openid.signed"] || "").split(",");
  for (const name of ["claimed_id", "identity", "return_to", "response_nonce"]) {
    if (!signed.includes(name)) throw new SteamError(400, "ข้อมูลจาก Steam ไม่ครบ");
  }

  // nonce ขึ้นต้นด้วยเวลา เช่น 2026-12-04T10:00:00Z... เก่าเกินไป = ลิงก์เก่า ใช้ไม่ได้
  const issuedAt = Date.parse((fields["openid.response_nonce"] || "").slice(0, 20));
  if (!issuedAt || Math.abs(Date.now() - issuedAt) > NONCE_MAX_AGE_MS) {
    throw new SteamError(400, "ผล login หมดอายุ กรุณากด Connect Steam ใหม่");
  }

  const match = /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/.exec(
    fields["openid.claimed_id"] || "",
  );
  if (!match) throw new SteamError(400, "ไม่พบ SteamID");

  // ห้ามข้าม: ส่งข้อมูลทั้งหมดกลับไปถาม Steam ว่าเป็นของจริงไหม (check_authentication)
  const body = new URLSearchParams({ ...fields, "openid.mode": "check_authentication" });
  let text;
  try {
    const response = await fetch(OPENID_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    text = await response.text();
  } catch (error) {
    console.error("Steam OpenID error:", error);
    throw new SteamError(502, "ติดต่อ Steam ไม่ได้ ลองใหม่อีกครั้ง");
  }

  if (!/^is_valid:true$/m.test(text)) {
    throw new SteamError(400, "Steam ไม่ยืนยันการ login นี้ กรุณากด Connect Steam ใหม่");
  }

  return match[1];
}

// เรียก Steam Web API แล้วคืน JSON
async function callApi(path, query) {
  const url = new URL(path, API_BASE);
  url.search = new URLSearchParams({ key: apiKey(), format: "json", ...query }).toString();

  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  } catch (error) {
    console.error("Steam API error:", error);
    throw new SteamError(502, "ติดต่อ Steam ไม่ได้ ลองใหม่อีกครั้ง");
  }
  if (!response.ok) {
    console.error("Steam API status:", response.status, path);
    throw new SteamError(502, "Steam ตอบกลับผิดพลาด ลองใหม่อีกครั้ง");
  }
  return response.json();
}

// ชื่อ, avatar, ลิงก์โปรไฟล์ Steam
async function getPlayerSummary(steamId) {
  const data = await callApi("/ISteamUser/GetPlayerSummaries/v2/", { steamids: steamId });
  const player = data?.response?.players?.[0];
  if (!player) return null;
  return {
    name: player.personaname,
    avatar_url: player.avatarfull || player.avatarmedium || null,
    profile_url: player.profileurl,
  };
}

// เกมทั้งหมดที่ผู้ใช้มี + ชั่วโมงเล่น
// ถ้าผู้ใช้ตั้ง Game details เป็น private Steam จะไม่ส่ง games มา → isPrivate = true
async function getOwnedGames(steamId) {
  const data = await callApi("/IPlayerService/GetOwnedGames/v1/", {
    steamid: steamId,
    include_appinfo: "1",
    include_played_free_games: "1",
  });
  const games = data?.response?.games;
  if (!Array.isArray(games)) return { isPrivate: true, games: [] };

  return {
    isPrivate: false,
    games: games.map((game) => ({
      appid: game.appid,
      name: game.name ?? null,
      playtime_minutes: game.playtime_forever ?? 0,
      playtime_2weeks: game.playtime_2weeks ?? 0,
      // rtime_last_played เป็นวินาที (0 = ไม่เคยเล่น)
      last_played_at: game.rtime_last_played ? new Date(game.rtime_last_played * 1000) : null,
    })),
  };
}

module.exports = { SteamError, verifyOpenId, getPlayerSummary, getOwnedGames };
