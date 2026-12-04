"use strict";

const express = require("express");
const Comment = require("../models/Comment");
const Like = require("../models/Like");
const { requireLogin } = require("../middleware/auth");
const { toInt } = require("../utils/validation");

const router = express.Router();

// อ่าน id จาก URL (/:id) ถ้าไม่ถูกต้องตอบ 400 แล้วคืน null
function readId(req, res) {
  const id = toInt(req.params.id, 1, Number.MAX_SAFE_INTEGER);
  if (!id) res.status(400).json({ error: "id ไม่ถูกต้อง" });
  return id;
}

// ---------- คอมเมนต์ ----------

// GET /api/reviews/:id/comments
// คอมเมนต์ทั้งหมดของรีวิวนี้ (ใครก็ดูได้)
router.get("/api/reviews/:id/comments", async (req, res) => {
  const id = readId(req, res);
  if (!id) return;

  try {
    const comments = await Comment.findByReview(id);
    return res.json({ comments });
  } catch (error) {
    console.error("Load comments error:", error);
    return res.status(500).json({ error: "โหลดคอมเมนต์ไม่สำเร็จ" });
  }
});

// POST /api/reviews/:id/comments   body: { body }
// เขียนคอมเมนต์ใต้รีวิว
router.post("/api/reviews/:id/comments", requireLogin, async (req, res) => {
  const id = readId(req, res);
  if (!id) return;

  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  if (body.length < 1 || body.length > 1000) {
    return res.status(400).json({ error: "คอมเมนต์ต้องยาว 1–1,000 ตัวอักษร" });
  }

  try {
    const comment = await Comment.create(req.user.id, id, body);
    return res.status(201).json(comment);
  } catch (error) {
    if (error.code === "23503") {
      return res.status(404).json({ error: "ไม่พบรีวิวนี้" });
    }
    console.error("Create comment error:", error);
    return res.status(500).json({ error: "ส่งคอมเมนต์ไม่สำเร็จ" });
  }
});

// DELETE /api/comments/:id
// ลบคอมเมนต์ (เฉพาะของตัวเอง)
router.delete("/api/comments/:id", requireLogin, async (req, res) => {
  const id = readId(req, res);
  if (!id) return;

  try {
    const deleted = await Comment.remove(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: "ไม่พบคอมเมนต์นี้ หรือไม่ใช่คอมเมนต์ของคุณ" });
    }
    return res.status(204).end();
  } catch (error) {
    console.error("Delete comment error:", error);
    return res.status(500).json({ error: "ลบคอมเมนต์ไม่สำเร็จ" });
  }
});

// ---------- like ----------

// GET /api/reviews/:id/likes/mine
// คนที่ login กด like รีวิวนี้ / คอมเมนต์ไหนไว้บ้าง
router.get("/api/reviews/:id/likes/mine", requireLogin, async (req, res) => {
  const id = readId(req, res);
  if (!id) return;

  try {
    return res.json(await Like.findMineForReview(req.user.id, id));
  } catch (error) {
    console.error("Load my likes error:", error);
    return res.status(500).json({ error: "โหลดข้อมูล like ไม่สำเร็จ" });
  }
});

// POST / DELETE /api/reviews/:id/likes  และ  /api/comments/:id/likes
// กด like / เลิก like  ตอบกลับ { liked, like_count }
for (const type of ["review", "comment"]) {
  const path = `/api/${type}s/:id/likes`;

  router.post(path, requireLogin, async (req, res) => {
    const id = readId(req, res);
    if (!id) return;
    try {
      return res.json(await Like.like(type, req.user.id, id));
    } catch (error) {
      if (error.code === "23503") {
        return res.status(404).json({ error: "ไม่พบสิ่งที่จะกด like" });
      }
      console.error("Like error:", error);
      return res.status(500).json({ error: "กด like ไม่สำเร็จ" });
    }
  });

  router.delete(path, requireLogin, async (req, res) => {
    const id = readId(req, res);
    if (!id) return;
    try {
      return res.json(await Like.unlike(type, req.user.id, id));
    } catch (error) {
      console.error("Unlike error:", error);
      return res.status(500).json({ error: "เลิก like ไม่สำเร็จ" });
    }
  });
}

module.exports = router;
