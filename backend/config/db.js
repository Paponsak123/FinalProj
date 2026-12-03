"use strict";

const { Pool } = require("pg");

// ต่อ Postgres ของ Supabase ด้วย connection string (DATABASE_URL ใน .env)
// Pool = เปิด connection ค้างไว้หลายเส้นแล้วใช้ซ้ำ ไม่ต้องต่อใหม่ทุก request
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Supabase บังคับใช้ SSL (ถ้าต่อ Postgres ในเครื่องตัวเองให้ตั้ง DB_SSL=false)
  ssl: process.env.DB_SSL === "false" ? false : { rejectUnauthorized: false },
  max: 5,
});

module.exports = pool;
