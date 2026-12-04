"use strict";

const express = require("express");
const Discover = require("../models/Discover");

const router = express.Router();

// GET /api/discover -> ดึงข้อมูลทั้งหมดของหน้าแรก Discover (เปิดดูได้โดยไม่ต้อง login)
router.get("/api/discover", async (req, res) => {
  try {
    const data = await Discover.getDiscoverData();
    return res.json(data);
  } catch (error) {
    console.error("Load discover error:", error);
    return res.status(500).json({ error: "โหลดข้อมูลหน้า Discover ไม่สำเร็จ" });
  }
});

module.exports = router;