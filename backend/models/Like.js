"use strict";

const pool = require("../config/db");

// like ของรีวิว และ like ของคอมเมนต์ ใช้ตารางคนละอัน แต่ทำงานเหมือนกัน
// (ชื่อตาราง/คอลัมน์มาจากในนี้เท่านั้น ไม่ได้รับจากผู้ใช้)
const TARGETS = {
  review: { table: "review_likes", column: "review_id" },
  comment: { table: "comment_likes", column: "comment_id" },
};

async function countLikes(type, id) {
  const { table, column } = TARGETS[type];
  const { rows } = await pool.query(`SELECT COUNT(*)::int AS n FROM ${table} WHERE ${column} = $1`, [id]);
  return rows[0].n;
}

// กด like (กดซ้ำก็ไม่ error เพราะ ON CONFLICT DO NOTHING)
async function like(type, userId, id) {
  const { table, column } = TARGETS[type];
  await pool.query(
    `INSERT INTO ${table} (user_id, ${column}) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [userId, id],
  );
  return { liked: true, like_count: await countLikes(type, id) };
}

// เลิก like
async function unlike(type, userId, id) {
  const { table, column } = TARGETS[type];
  await pool.query(`DELETE FROM ${table} WHERE user_id = $1 AND ${column} = $2`, [userId, id]);
  return { liked: false, like_count: await countLikes(type, id) };
}

// คนที่ login กด like อะไรไว้บ้างในรีวิวนี้ (ตัวรีวิว + คอมเมนต์ข้างใน)
async function findMineForReview(userId, reviewId) {
  const review = await pool.query(
    `SELECT 1 FROM review_likes WHERE user_id = $1 AND review_id = $2`,
    [userId, reviewId],
  );
  const comments = await pool.query(
    `SELECT l.comment_id::int AS id
     FROM comment_likes l JOIN comments c ON c.id = l.comment_id
     WHERE l.user_id = $1 AND c.review_id = $2`,
    [userId, reviewId],
  );
  return { review: review.rowCount > 0, comments: comments.rows.map((row) => row.id) };
}

module.exports = { like, unlike, findMineForReview };
