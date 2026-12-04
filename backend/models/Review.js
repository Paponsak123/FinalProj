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

// ลำดับการเรียงที่อนุญาต (รับจาก URL แต่ไม่เอาไปต่อ SQL ตรงๆ)
// รีวิวถูกจัดกลุ่มตามเดือนเสมอ แล้วค่อยเรียงภายในเดือนนั้น
const SORTS = {
  loved: "like_count DESC, r.created_at DESC", // Most loved: like เยอะสุดก่อน
  newest: "r.created_at DESC", // All reviews: ใหม่สุดก่อน
};

const MAX_REVIEWS = 200; // กันดึงทีเดียวเยอะเกินไป

// สร้าง WHERE จากตัวกรอง (ใช้ $n ทั้งหมด กัน SQL injection)
function buildWhere({ appid, rating, year, since }, values) {
  const clauses = [];
  if (appid) {
    values.push(appid);
    clauses.push(`r.appid = $${values.length}`);
  }
  if (rating) {
    values.push(rating);
    clauses.push(`r.rating = $${values.length}`);
  }
  if (year) {
    values.push(year);
    clauses.push(`EXTRACT(YEAR FROM r.created_at) = $${values.length}`);
  }
  if (since) {
    values.push(`${since}-01`); // since = "2026-10" = ตั้งแต่ต้นเดือนนั้น
    clauses.push(`r.created_at >= $${values.length}::date`);
  }
  return clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
}

// READ: รายการรีวิว (กรองตามเกม / ดาว / ปี / ตั้งแต่เดือนไหน)
async function findAll({ appid, rating, year, since, sort }) {
  const values = [];
  const where = buildWhere({ appid, rating, year, since }, values);
  values.push(MAX_REVIEWS);

  const { rows } = await pool.query(
    `${SELECT_REVIEW}
     ${where}
     ORDER BY date_trunc('month', r.created_at) DESC, ${SORTS[sort] ?? SORTS.newest}
     LIMIT $${values.length}`,
    values,
  );
  return rows;
}

// เดือนที่มีรีวิว + จำนวนรีวิวในเดือนนั้น (ตามตัวกรองเดียวกัน) เช่น { month: "2026-10", count: 12 }
async function countByMonth({ appid, rating, year }) {
  const values = [];
  const where = buildWhere({ appid, rating, year }, values);
  const { rows } = await pool.query(
    `SELECT to_char(date_trunc('month', r.created_at), 'YYYY-MM') AS month, COUNT(*)::int AS count
     FROM reviews r
     ${where}
     GROUP BY 1
     ORDER BY 1 DESC`,
    values,
  );
  return rows;
}

// ตัวเลือกของ dropdown: เกมที่มีรีวิว และปีที่มีรีวิว
async function getFilterOptions() {
  const games = await pool.query(
    `SELECT g.appid, g.name, COUNT(*)::int AS count
     FROM reviews r JOIN games g ON g.appid = r.appid
     GROUP BY g.appid, g.name
     ORDER BY g.name`,
  );
  const years = await pool.query(
    `SELECT DISTINCT EXTRACT(YEAR FROM created_at)::int AS year FROM reviews ORDER BY year DESC`,
  );
  return { games: games.rows, years: years.rows.map((row) => row.year) };
}

// เกมที่มีคนรีวิวเยอะสุดใน 30 วันล่าสุด (sidebar "Games getting people talking")
async function findTrendingGames(limit = 3) {
  const { rows } = await pool.query(
    `SELECT g.appid, g.name, g.cover_url, COUNT(*)::int AS review_count
     FROM reviews r JOIN games g ON g.appid = r.appid
     WHERE r.created_at >= now() - interval '30 days'
     GROUP BY g.appid, g.name, g.cover_url
     ORDER BY review_count DESC, g.name
     LIMIT $1`,
    [limit],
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

// ชั่วโมงเล่นเกมนี้จาก Steam (ไม่เคยเล่น หรือยังไม่เชื่อม Steam = null)
async function findSteamHours(userId, appid) {
  const { rows } = await pool.query(
    `SELECT ROUND(playtime_minutes / 60.0, 1)::float AS hours
     FROM user_games
     WHERE user_id = $1 AND appid = $2 AND playtime_minutes > 0`,
    [userId, appid],
  );
  return rows[0]?.hours ?? null;
}

// CREATE: เขียนรีวิวใหม่ (user_id มาจาก token เสมอ ไม่รับจาก body)
// is_verified และ hours_played จาก Steam ให้ trigger ใน database ตั้งให้
async function create(userId, { appid, rating, body, is_spoiler }) {
  const { rows } = await pool.query(
    `INSERT INTO reviews (user_id, appid, rating, body, is_spoiler)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [userId, appid, rating, body, is_spoiler],
  );
  return findById(rows[0].id);
}

// UPDATE: แก้รีวิว ได้เฉพาะของตัวเอง (WHERE user_id = คนที่ login)
// ล้าง hours_played ทิ้งก่อน แล้วให้ trigger ใส่ชั่วโมงล่าสุดจาก Steam ใหม่
async function update(id, userId, { rating, body, is_spoiler }) {
  const { rows } = await pool.query(
    `UPDATE reviews
     SET rating = $3, body = $4, is_spoiler = $5, hours_played = NULL
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [id, userId, rating, body, is_spoiler],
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

module.exports = {
  findAll,
  countByMonth,
  getFilterOptions,
  findTrendingGames,
  findById,
  findMine,
  findSteamHours,
  create,
  update,
  remove,
};
