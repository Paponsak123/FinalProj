"use strict";

const pool = require("../config/db");

// คอลัมน์ที่ส่งกลับไปให้ frontend: คอมเมนต์ + ชื่อคนเขียน + จำนวน like
const SELECT_COMMENT = `
  SELECT c.id::int AS id, c.review_id::int AS review_id, c.body, c.created_at,
         p.id AS user_id, p.username, p.display_name, p.avatar_url,
         (SELECT COUNT(*)::int FROM comment_likes l WHERE l.comment_id = c.id) AS like_count
  FROM comments c
  JOIN profiles p ON p.id = c.user_id`;

// READ: คอมเมนต์ทั้งหมดของรีวิวนี้ (เก่าสุดก่อน อ่านเป็นบทสนทนา)
async function findByReview(reviewId) {
  const { rows } = await pool.query(
    `${SELECT_COMMENT} WHERE c.review_id = $1 ORDER BY c.created_at ASC LIMIT 500`,
    [reviewId],
  );
  return rows;
}

// READ: คอมเมนต์เดียว
async function findById(id) {
  const { rows } = await pool.query(`${SELECT_COMMENT} WHERE c.id = $1`, [id]);
  return rows[0] ?? null;
}

// CREATE: เขียนคอมเมนต์ (user_id มาจาก token เสมอ)
async function create(userId, reviewId, body) {
  const { rows } = await pool.query(
    `INSERT INTO comments (review_id, user_id, body) VALUES ($1, $2, $3) RETURNING id`,
    [reviewId, userId, body],
  );
  return findById(rows[0].id);
}

// DELETE: ลบคอมเมนต์ ได้เฉพาะของตัวเอง
async function remove(id, userId) {
  const { rowCount } = await pool.query(`DELETE FROM comments WHERE id = $1 AND user_id = $2`, [
    id,
    userId,
  ]);
  return rowCount > 0;
}

module.exports = { findByReview, findById, create, remove };
