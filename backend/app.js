"use strict";

// 1) โหลดค่าจาก .env ก่อนใช้งาน package อื่น
require("dotenv").config({ quiet: true });

if (!process.env.DATABASE_URL) {
  throw new Error("Missing DATABASE_URL in .env");
}

const express = require("express");
const cors = require("cors");

const gameRoutes = require("./routes/games");

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// 2) middleware
// ให้เว็บ frontend (Next.js) เรียก API นี้จากเบราว์เซอร์ได้
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());

// 3) routes
app.get("/api", (req, res) => res.json({ ok: true, name: "Afterplay API" }));
app.use(gameRoutes); // /api/games, /api/games/filters, /api/games/:appid

// path ที่ไม่มีอยู่จริง
app.use((req, res) => res.status(404).json({ error: "Not found" }));

// 4) รันบนเครื่องตัวเอง (node app.js) ให้ listen; บน Vercel ใช้ app ที่ export ออกไป
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
