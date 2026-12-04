"use strict";

const pool = require("../config/db");

// คอลัมน์ที่ส่งกลับไปให้ frontend: รีวิว + ชื่อคนเขียน + ชื่อเกม + จำนวน like/คอมเมนต์
const SELECT_REVIEW = `
  SELECT r.id::int AS id, r.appid, r.rating, r.body, r.hours_played::float AS hours_played,
         r.is_spoiler, r.is_verified, r.created_at, r.updated_at,
         p.id AS user_id, p.username, p.display_name, p.avatar_url,
         g.name AS game_name, g.cover_url AS game_cover_url, g.release_year AS game_release_year,
         (SELECT COUNT(*)::int FROM review_likes l WHERE l.review_id = r.id) AS like_count,
         (SELECT COUNT(*)::int FROM comments c     WHERE c.review_id = r.id) AS comment_count
  FROM reviews r
  JOIN profiles p ON p.id = r.user_id
  JOIN games g    ON g.appid = r.appid`;

const PAGE_SIZE = 10;

// READ: รีวิวล่าสุด (กรองตามเกมได้)
async function findAll({ appid, page }) {
  const values = [PAGE_SIZE, (page - 1) * PAGE_SIZE];
  let where = "";
  if (appid) {
    values.push(appid);
    where = `WHERE r.appid = $3`;
  }

  const { rows } = await pool.query(
    `${SELECT_REVIEW}
     ${where}
     ORDER BY r.created_at DESC
     LIMIT $1 OFFSET $2`,
    values,
  );
  return rows;
}

// READ: รีวิวเดียว
async function findById(id) {
  const { rows } = await pool.query(`${SELECT_REVIEW} WHERE r.id = $1`, [id]);
  return rows[0] ?? null;
}

// READ: รีวิวของฉันสำหรับเกมนี้ (ใช้ตอนเปิด popup ถ้าเคยรีวิวแล้วจะเป็นการแก้ไข)
async function findMine(userId, appid) {
  const { rows } = await pool.query(`${SELECT_REVIEW} WHERE r.user_id = $1 AND r.appid = $2`, [
    userId,
    appid,
  ]);
  return rows[0] ?? null;
}

// CREATE: เขียนรีวิวใหม่ (user_id มาจาก token เสมอ ไม่รับจาก body)
// is_verified และ hours_played จาก Steam ให้ trigger ใน database ตั้งให้
async function create(userId, { appid, rating, body, hours_played, is_spoiler }) {
  const { rows } = await pool.query(
    `INSERT INTO reviews (user_id, appid, rating, body, hours_played, is_spoiler)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [userId, appid, rating, body, hours_played, is_spoiler],
  );
  return findById(rows[0].id);
}

// UPDATE: แก้รีวิว ได้เฉพาะของตัวเอง (WHERE user_id = คนที่ login)
async function update(id, userId, { rating, body, hours_played, is_spoiler }) {
  const { rows } = await pool.query(
    `UPDATE reviews
     SET rating = $3, body = $4, hours_played = $5, is_spoiler = $6
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [id, userId, rating, body, hours_played, is_spoiler],
  );
  return rows[0] ? findById(rows[0].id) : null; // null = ไม่มีรีวิวนี้ หรือไม่ใช่ของเรา
}

// DELETE: ลบรีวิว ได้เฉพาะของตัวเอง (like และคอมเมนต์ถูกลบตามด้วย cascade)
async function remove(id, userId) {
  const { rowCount } = await pool.query(`DELETE FROM reviews WHERE id = $1 AND user_id = $2`, [
    id,
    userId,
  ]);
  return rowCount > 0;
}

module.exports = { findAll, findById, findMine, create, update, remove };
