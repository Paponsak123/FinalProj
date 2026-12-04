"use strict";

const express = require("express");
const Steam = require("../models/Steam");
const { requireLogin } = require("../middleware/auth");
const { SteamError, verifyOpenId, getPlayerSummary, getOwnedGames } = require("../utils/steam");

const router = express.Router();

// หน้าในเว็บ frontend ที่ Steam พากลับมาหลัง login (ต้องตรงกับ STEAM_RETURN_PATH ใน frontend/lib/steam.ts)
const RETURN_PATH = "/settings";

function frontendUrl() {
  return (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");
}

// สถานะ Steam ที่ส่งให้หน้า Settings (ดึงชื่อ/avatar จาก Steam สด ๆ ถ้าดึงไม่ได้ให้ profile = null)
async function buildStatus(userId) {
  const status = await Steam.findStatus(userId);
  if (!status) return null;
  if (!status.steam_id) return { connected: false };

  const profile = await getPlayerSummary(status.steam_id).catch(() => null);
  return { connected: true, ...status, profile };
}

function sendError(res, error, label) {
  if (error instanceof SteamError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error.code === "23505") {
    return res.status(409).json({ error: "บัญชี Steam นี้เชื่อมกับบัญชี Afterplay อื่นอยู่แล้ว" });
  }
  console.error(`${label} error:`, error);
  return res.status(500).json({ error: `${label} ไม่สำเร็จ` });
}

// GET /api/steam
// สถานะการเชื่อม Steam ของคนที่ login อยู่
router.get("/api/steam", requireLogin, async (req, res) => {
  try {
    const status = await buildStatus(req.user.id);
    if (!status) return res.status(404).json({ error: "ไม่พบโปรไฟล์" });
    return res.json(status);
  } catch (error) {
    return sendError(res, error, "โหลดสถานะ Steam");
  }
});

// POST /api/steam/connect   body: { params: { "openid.mode": ..., ... } }
// frontend ส่งค่า openid.* ที่ Steam แนบมาใน URL มาให้ตรวจ → ผูก SteamID → ดึงเกมทั้งหมด
router.post("/api/steam/connect", requireLogin, async (req, res) => {
  try {
    const steamId = await verifyOpenId(req.body?.params, frontendUrl() + RETURN_PATH);
    const owned = await getOwnedGames(steamId);
    await Steam.link(req.user.id, steamId, owned.games);

    const status = await buildStatus(req.user.id);
    return res.json({ ...status, is_private: owned.isPrivate });
  } catch (error) {
    return sendError(res, error, "เชื่อม Steam");
  }
});

// POST /api/steam/sync
// ดึงเกมและชั่วโมงเล่นจาก Steam ใหม่ (ปุ่ม Sync now)
router.post("/api/steam/sync", requireLogin, async (req, res) => {
  try {
    const status = await Steam.findStatus(req.user.id);
    if (!status?.steam_id) {
      return res.status(400).json({ error: "ยังไม่ได้เชื่อม Steam" });
    }

    const owned = await getOwnedGames(status.steam_id);
    await Steam.sync(req.user.id, owned.games);

    return res.json({ ...(await buildStatus(req.user.id)), is_private: owned.isPrivate });
  } catch (error) {
    return sendError(res, error, "Sync Steam");
  }
});

// DELETE /api/steam
// เลิกเชื่อม Steam (ลบเกมที่ดึงมา และเอาป้าย Verified ออกจากรีวิว)
router.delete("/api/steam", requireLogin, async (req, res) => {
  try {
    await Steam.unlink(req.user.id);
    return res.status(204).end();
  } catch (error) {
    return sendError(res, error, "เลิกเชื่อม Steam");
  }
});

module.exports = router;
