"use strict";

const { Pool } = require("pg");

// ต่อ Postgres ของ Supabase ด้วย connection string (DATABASE_URL ใน .env)
// Pool = เปิด connection ค้างไว้หลายเส้นแล้วใช้ซ้ำ ไม่ต้องต่อใหม่ทุก request
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Supabase บังคับใช้ SSL (ถ้าต่อ Postgres ในเครื่องตัวเองให้ตั้ง DB_SSL=false)
  ssl: process.env.DB_SSL === "false" ? false : { rejectUnauthorized: false },
  // บน Vercel มี backend หลายตัวพร้อมกัน แต่ละตัวถือ connection ไว้น้อยๆ ไม่ให้ pooler ของ Supabase เต็ม
  max: 2,
  // ว่างเกิน 10 วินาทีให้คืน connection
  idleTimeoutMillis: 10_000,
  // ต่อ database ไม่ได้ภายใน 5 วินาทีให้ error เลย ไม่ค้างจน request timeout
  connectionTimeoutMillis: 5_000,
});

// pooler ตัด connection ที่ว่างอยู่ได้ ถ้าไม่ดัก event นี้ node จะ crash ทั้ง process
pool.on("error", (err) => {
  console.error("Postgres idle client error:", err.message);
});

module.exports = pool;
