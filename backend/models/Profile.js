"use strict";

const pool = require("../config/db");

// READ: โปรไฟล์จาก id ของผู้ใช้
async function findById(id) {
  const { rows } = await pool.query(
    `SELECT id, username, display_name, avatar_url, bio, created_at
     FROM profiles
     WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

module.exports = { findById };
