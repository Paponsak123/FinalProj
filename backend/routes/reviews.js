"use strict";

const express = require("express");
const Review = require("../models/Review");
const { requireLogin } = require("../middleware/auth");
const { toInt, parseReviewBody, parseReviewQuery } = require("../utils/validation");

const router = express.Router();

// GET /api/reviews?appid=&rating=&year=&since=2026-10&sort=loved
// รายการรีวิว (ใครก็ดูได้)
router.get("/api/reviews", async (req, res) => {
  try {
    const reviews = await Review.findAll(parseReviewQuery(req.query));
    return res.json({ reviews });
  } catch (error) {
    console.error("Load reviews error:", error);
    return res.status(500).json({ error: "โหลดรีวิวไม่สำเร็จ" });
  }
});

// GET /api/reviews/overview?appid=&rating=&year=
// ข้อมูลประกอบหน้า Reviews: เดือนที่มีรีวิว, ตัวเลือก dropdown, เกมที่คนพูดถึง  (ต้องอยู่ก่อน /:id)
router.get("/api/reviews/overview", async (req, res) => {
  try {
    const filters = parseReviewQuery(req.query);
    const [months, options, trending] = await Promise.all([
      Review.countByMonth(filters),
      Review.getFilterOptions(),
      Review.findTrendingGames(),
    ]);
    return res.json({ months, ...options, trending });
  } catch (error) {
    console.error("Load review overview error:", error);
    return res.status(500).json({ error: "โหลดข้อมูลหน้า Reviews ไม่สำเร็จ" });
  }
});

// GET /api/reviews/mine?appid=123
// รีวิวของฉันสำหรับเกมนี้ (ไม่มี = review: null) + ชั่วโมงเล่นจาก Steam  ต้องอยู่ก่อน /:id
router.get("/api/reviews/mine", requireLogin, async (req, res) => {
  const appid = toInt(req.query.appid, 1, 2147483647);
  if (!appid) {
    return res.status(400).json({ error: "appid ไม่ถูกต้อง" });
  }

  try {
    const [review, steamHours] = await Promise.all([
      Review.findMine(req.user.id, appid),
      Review.findSteamHours(req.user.id, appid),
    ]);
    return res.json({ review, steam_hours: steamHours });
  } catch (error) {
    console.error("Load my review error:", error);
    return res.status(500).json({ error: "โหลดรีวิวไม่สำเร็จ" });
  }
});

// GET /api/reviews/:id
router.get("/api/reviews/:id", async (req, res) => {
  const id = toInt(req.params.id, 1, Number.MAX_SAFE_INTEGER);
  if (!id) {
    return res.status(400).json({ error: "id ไม่ถูกต้อง" });
  }

  try {
    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ error: "ไม่พบรีวิวนี้" });
    }
    return res.json(review);
  } catch (error) {
    console.error("Load review error:", error);
    return res.status(500).json({ error: "โหลดรีวิวไม่สำเร็จ" });
  }
});

// POST /api/reviews   body: { appid, rating, body, hours_played, is_spoiler }
// เขียนรีวิวใหม่
router.post("/api/reviews", requireLogin, async (req, res) => {
  const { data, error } = parseReviewBody(req.body ?? {}, { requireAppid: true });
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const review = await Review.create(req.user.id, data);
    return res.status(201).json(review);
  } catch (err) {
    // 23505 = ซ้ำ (unique): รีวิวเกมนี้ไปแล้ว,  23503 = ไม่มีเกมนี้ใน games
    if (err.code === "23505") {
      return res.status(409).json({ error: "คุณรีวิวเกมนี้ไปแล้ว แก้ไขรีวิวเดิมแทนได้" });
    }
    if (err.code === "23503") {
      return res.status(404).json({ error: "ไม่พบเกมนี้" });
    }
    console.error("Create review error:", err);
    return res.status(500).json({ error: "บันทึกรีวิวไม่สำเร็จ" });
  }
});

// PUT /api/reviews/:id   body: { rating, body, hours_played, is_spoiler }
// แก้รีวิวของตัวเอง
router.put("/api/reviews/:id", requireLogin, async (req, res) => {
  const id = toInt(req.params.id, 1, Number.MAX_SAFE_INTEGER);
  if (!id) {
    return res.status(400).json({ error: "id ไม่ถูกต้อง" });
  }

  const { data, error } = parseReviewBody(req.body ?? {}, { requireAppid: false });
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const review = await Review.update(id, req.user.id, data);
    if (!review) {
      return res.status(404).json({ error: "ไม่พบรีวิวนี้ หรือไม่ใช่รีวิวของคุณ" });
    }
    return res.json(review);
  } catch (err) {
    console.error("Update review error:", err);
    return res.status(500).json({ error: "แก้ไขรีวิวไม่สำเร็จ" });
  }
});

// DELETE /api/reviews/:id
// ลบรีวิวของตัวเอง
router.delete("/api/reviews/:id", requireLogin, async (req, res) => {
  const id = toInt(req.params.id, 1, Number.MAX_SAFE_INTEGER);
  if (!id) {
    return res.status(400).json({ error: "id ไม่ถูกต้อง" });
  }

  try {
    const deleted = await Review.remove(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: "ไม่พบรีวิวนี้ หรือไม่ใช่รีวิวของคุณ" });
    }
    return res.status(204).end();
  } catch (err) {
    console.error("Delete review error:", err);
    return res.status(500).json({ error: "ลบรีวิวไม่สำเร็จ" });
  }
});

module.exports = router;
