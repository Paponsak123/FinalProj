"use strict";

const express = require("express");
const Player = require("../models/Player");
const { requireLogin, optionalLogin } = require("../middleware/auth");
const { toInt } = require("../utils/validation");

const router = express.Router();

// GET /api/players/games/search?q=... -> ค้นหาเกมสำหรับเลือกใส่ Top 5
router.get("/api/players/games/search", async (req, res) => {
  try {
    const games = await Player.searchGames(req.query.q);
    return res.json(games);
  } catch (error) {
    console.error("Search games error:", error);
    return res.status(500).json({ error: "ค้นหารายชื่อเกมไม่สำเร็จ" });
  }
});

// GET /api/players/:username
router.get("/api/players/:username", optionalLogin, async (req, res) => {
  try {
    const profile = await Player.findByUsername(
      req.params.username,
      req.user?.id || null
    );
    if (!profile) {
      return res.status(404).json({ error: "ไม่พบผู้เล่นนี้" });
    }
    return res.json(profile);
  } catch (error) {
    console.error("Load player profile error:", error);
    return res.status(500).json({ error: "โหลดข้อมูลโปรไฟล์ไม่สำเร็จ" });
  }
});

// PATCH /api/players/me -> แก้ไขข้อมูลโปรไฟล์ของตัวเอง
router.patch("/api/players/me", requireLogin, async (req, res) => {
  const displayName = typeof req.body.display_name === "string" ? req.body.display_name.trim() : "";
  const bio = typeof req.body.bio === "string" ? req.body.bio.trim() : "";
  const avatarUrl = typeof req.body.avatar_url === "string" ? req.body.avatar_url.trim() : "";
  const bannerUrl = typeof req.body.banner_url === "string" ? req.body.banner_url.trim() : "";

  if (displayName.length > 40) {
    return res.status(400).json({ error: "Display name ต้องไม่เกิน 40 ตัวอักษร" });
  }
  if (bio.length > 160) {
    return res.status(400).json({ error: "Bio ต้องไม่เกิน 160 ตัวอักษร" });
  }

  try {
    const updated = await Player.updateProfile(req.user.id, {
      display_name: displayName,
      bio,
      avatar_url: avatarUrl,
      banner_url: bannerUrl,
    });
    if (!updated) {
      return res.status(404).json({ error: "ไม่พบข้อมูลโปรไฟล์" });
    }
    return res.json(updated);
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ error: "บันทึกข้อมูลโปรไฟล์ไม่สำเร็จ" });
  }
});

// POST /api/players/:username/follow
router.post("/api/players/:username/follow", requireLogin, async (req, res) => {
  try {
    const result = await Player.follow(req.user.id, req.params.username);
    if (!result) return res.status(404).json({ error: "ไม่พบผู้เล่นนี้" });
    if (result.self) return res.status(400).json({ error: "ติดตามตัวเองไม่ได้" });
    return res.json(result);
  } catch (error) {
    console.error("Follow error:", error);
    return res.status(500).json({ error: "กดติดตามไม่สำเร็จ" });
  }
});

// DELETE /api/players/:username/follow
router.delete("/api/players/:username/follow", requireLogin, async (req, res) => {
  try {
    const result = await Player.unfollow(req.user.id, req.params.username);
    if (!result) return res.status(404).json({ error: "ไม่พบผู้เล่นนี้" });
    return res.json(result);
  } catch (error) {
    console.error("Unfollow error:", error);
    return res.status(500).json({ error: "เลิกติดตามไม่สำเร็จ" });
  }
});


// GET /api/players/:username/followers -> รายชื่อคนที่ติดตามผู้เล่นนี้
router.get("/api/players/:username/followers", optionalLogin, async (req, res) => {
  try {
    const list = await Player.getFollowList(
      req.params.username,
      "followers",
      req.user?.id || null
    );
    if (!list) return res.status(404).json({ error: "ไม่พบผู้เล่นนี้" });
    return res.json(list);
  } catch (error) {
    console.error("Load followers error:", error);
    return res.status(500).json({ error: "โหลดรายชื่อผู้ติดตามไม่สำเร็จ" });
  }
});

// GET /api/players/:username/following -> รายชื่อคนที่ผู้เล่นนี้กำลังติดตาม
router.get("/api/players/:username/following", optionalLogin, async (req, res) => {
  try {
    const list = await Player.getFollowList(
      req.params.username,
      "following",
      req.user?.id || null
    );
    if (!list) return res.status(404).json({ error: "ไม่พบผู้เล่นนี้" });
    return res.json(list);
  } catch (error) {
    console.error("Load following error:", error);
    return res.status(500).json({ error: "โหลดรายชื่อที่กำลังติดตามไม่สำเร็จ" });
  }
});

// PUT /api/players/me/favorites/:position -> เพิ่ม/เปลี่ยนเกมในช่อง 1-5
router.put("/api/players/me/favorites/:position", requireLogin, async (req, res) => {
  const position = toInt(req.params.position, 1, 5);
  const appid = Number(req.body.appid);

  if (!position) {
    return res.status(400).json({ error: "ตำแหน่งช่อง favorites ต้องอยู่ระหว่าง 1-5" });
  }
  if (!Number.isInteger(appid) || appid <= 0) {
    return res.status(400).json({ error: "กรุณาเลือกเกมที่ถูกต้อง" });
  }

  try {
    const saved = await Player.setFavorite(req.user.id, position, appid);
    if (saved?.duplicate) {
      return res.status(400).json({ error: "เกมนี้อยู่ใน Top 5 ของคุณแล้ว" });
    }
    if (!saved) {
      return res.status(404).json({ error: "ไม่พบข้อมูลเกมในระบบ" });
    }
    return res.json(saved);
  } catch (error) {
    console.error("Set favorite error:", error);
    return res.status(500).json({ error: "เพิ่มเกมโปรดไม่สำเร็จ" });
  }
});

// DELETE /api/players/me/favorites/:position -> ลบเกมออกจากช่อง 1-5
router.delete("/api/players/me/favorites/:position", requireLogin, async (req, res) => {
  const position = toInt(req.params.position, 1, 5);
  if (!position) {
    return res.status(400).json({ error: "ตำแหน่งช่อง favorites ต้องอยู่ระหว่าง 1-5" });
  }
  try {
    const removed = await Player.removeFavorite(req.user.id, position);
    if (!removed) return res.status(404).json({ error: "ไม่พบรายการในช่องนี้" });
    return res.status(204).end();
  } catch (error) {
    console.error("Remove favorite error:", error);
    return res.status(500).json({ error: "ลบเกมโปรดไม่สำเร็จ" });
  }
});

module.exports = router;