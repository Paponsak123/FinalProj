"use strict";

// 1) โหลดค่าจาก .env ก่อนใช้งาน package อื่น
require("dotenv").config({ quiet: true });

for (const name of ["DATABASE_URL", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"]) {
  if (!process.env[name]) {
    throw new Error(`Missing ${name} in .env`);
  }
}

const express = require("express");
const cors = require("cors");

const gameRoutes = require("./routes/games");
const reviewRoutes = require("./routes/reviews");
const commentRoutes = require("./routes/comments");
const userRoutes = require("./routes/users");
const steamRoutes = require("./routes/steam");
const discoverRoutes = require("./routes/discover");
const playerRoutes = require("./routes/players");

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// 2) middleware
// ให้เว็บ frontend (Next.js) เรียก API นี้จากเบราว์เซอร์ได้
// ตัด / ท้ายออก: เบราว์เซอร์ส่ง origin มาแบบไม่มี / ถ้าใน .env ใส่ "http://localhost:3000/" จะโดน CORS บล็อก
const frontendOrigin = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/+$/, "");
app.use(cors({ origin: frontendOrigin, credentials: true }));
app.use(express.json({ limit: "5mb" }));

// 3) routes
app.get("/api", (req, res) => res.json({ ok: true, name: "Afterplay API" }));
app.use(gameRoutes); // /api/games, /api/games/filters, /api/games/:appid
app.use(reviewRoutes); // /api/reviews (GET, POST, PUT, DELETE)
app.use(commentRoutes); // /api/reviews/:id/comments, /api/comments/:id, like ของรีวิว/คอมเมนต์
app.use(userRoutes); // /api/me
app.use(steamRoutes); // /api/steam, /api/steam/connect, /api/steam/sync
app.use(discoverRoutes); // /api/discover
app.use(playerRoutes); // /api/players/:username, /api/players/me/favorites/:position

// path ที่ไม่มีอยู่จริง
app.use((req, res) => res.status(404).json({ error: "Not found" }));

// 4) รันบนเครื่องตัวเอง (node app.js) ให้ listen; บน Vercel ใช้ app ที่ export ออกไป
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
