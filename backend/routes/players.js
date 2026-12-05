"use strict";

const express = require("express");
const Player = require("../models/Player");
const { requireLogin } = require("../middleware/auth");
const { toInt } = require("../utils/validation");

const router = express.Router();

// GET /api/players/:username -> ดึงโปรไฟล์ผู้เล่นตาม username
router.get("/api/players/:username", async (req, res) => {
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

// DELETE /api/players/me/favorites/:position -> ลบเกมโปรดออกจากช่อง 1-5 ของตัวเอง
router.delete("/api/players/me/favorites/:position", requireLogin, async (req, res) => {
  const position = toInt(req.params.position, 1, 5);
  if (!position) {
    return res.status(400).json({ error: "ตำแหน่งช่อง favorites ต้องอยู่ระหว่าง 1-5" });
  }

  try {
    const removed = await Player.removeFavorite(req.user.id, position);
    if (!removed) {
      return res.status(404).json({ error: "ไม่พบรายการในช่องนี้" });
    }
    return res.status(204).end();
  } catch (error) {
    console.error("Remove favorite error:", error);
    return res.status(500).json({ error: "ลบเกมโปรดไม่สำเร็จ" });
  }
});

module.exports = router;