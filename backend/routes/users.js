"use strict";

const express = require("express");
const Profile = require("../models/Profile");
const { requireLogin } = require("../middleware/auth");

const router = express.Router();

// GET /api/me
// โปรไฟล์ของคนที่ login อยู่ (ใช้แสดง "Reviewing as ...")
router.get("/api/me", requireLogin, async (req, res) => {
  try {
    const profile = await Profile.findById(req.user.id);
    if (!profile) {
      return res.status(404).json({ error: "ไม่พบโปรไฟล์" });
    }
    return res.json(profile);
  } catch (error) {
    console.error("Load profile error:", error);
    return res.status(500).json({ error: "โหลดโปรไฟล์ไม่สำเร็จ" });
  }
});

module.exports = router;
