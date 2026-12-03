"use strict";

const express = require("express");
const Game = require("../models/Game");
const { toInt, parseGameQuery } = require("../utils/validation");

const router = express.Router();

// GET /api/games?q=&genre=&year=&sort=&period=&page=
// รายการเกมสำหรับหน้า Games
router.get("/api/games", async (req, res) => {
  try {
    const filters = parseGameQuery(req.query);
    const result = await Game.findAll(filters);
    return res.json(result);
  } catch (error) {
    console.error("Load games error:", error);
    return res.status(500).json({ error: "โหลดรายการเกมไม่สำเร็จ" });
  }
});

// GET /api/games/filters
// ตัวเลือกแนวเกมและปี (ต้องอยู่ก่อน /:appid ไม่งั้น "filters" จะถูกมองเป็น appid)
router.get("/api/games/filters", async (req, res) => {
  try {
    const options = await Game.getFilterOptions();
    return res.json(options);
  } catch (error) {
    console.error("Load game filters error:", error);
    return res.status(500).json({ error: "โหลดตัวกรองไม่สำเร็จ" });
  }
});

// GET /api/games/:appid
// ข้อมูลเกมเดียว
router.get("/api/games/:appid", async (req, res) => {
  const appid = toInt(req.params.appid, 1, 2147483647);
  if (!appid) {
    return res.status(400).json({ error: "appid ไม่ถูกต้อง" });
  }

  try {
    const game = await Game.findById(appid);
    if (!game) {
      return res.status(404).json({ error: "ไม่พบเกมนี้" });
    }
    return res.json(game);
  } catch (error) {
    console.error("Load game error:", error);
    return res.status(500).json({ error: "โหลดข้อมูลเกมไม่สำเร็จ" });
  }
});

module.exports = router;
