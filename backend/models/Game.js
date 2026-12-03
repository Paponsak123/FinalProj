"use strict";

const pool = require("../config/db");

const PAGE_SIZE = 8;

// วิธีเรียงที่อนุญาต: ชื่อใน URL -> ORDER BY
// (ห้ามเอาค่าจาก URL ไปต่อเป็น SQL ตรงๆ ต้องเลือกจากรายการนี้เท่านั้น)
const SORTS = {
  popular: "players DESC, review_count DESC, g.name ASC",
  rating: "avg_rating DESC NULLS LAST, review_count DESC, g.name ASC",
  reviews: "review_count DESC, g.name ASC",
  newest: "g.release_year DESC NULLS LAST, g.name ASC",
  name: "g.name ASC",
};

// คะแนนเฉลี่ยและจำนวนรีวิวของแต่ละเกม
const REVIEW_STATS = `
  SELECT appid, COUNT(*) AS review_count, ROUND(AVG(rating), 1) AS avg_rating
  FROM reviews
  GROUP BY appid`;

// จำนวนคนที่เล่น (จาก Steam ของผู้ใช้ที่เชื่อมบัญชีแล้ว)
// Steam ให้ข้อมูลแค่ "2 สัปดาห์ล่าสุด" กับ "ทั้งหมด"
const PLAYER_STATS = `
  SELECT appid,
         COUNT(*) FILTER (WHERE playtime_2weeks > 0)  AS recent_players,
         COUNT(*) FILTER (WHERE playtime_minutes > 0) AS total_players
  FROM user_games
  GROUP BY appid`;

// กัน % และ _ ที่ผู้ใช้พิมพ์ ไม่ให้กลายเป็น wildcard ของ ILIKE
function escapeLike(text) {
  return text.replace(/[\\%_]/g, "\\$&");
}

// สร้าง WHERE จากตัวกรอง ค่าทุกตัวส่งเป็น $1, $2 ... (กัน SQL injection)
function buildWhere({ q, genres, year }) {
  const conditions = [];
  const values = [];

  if (q) {
    values.push(`%${escapeLike(q)}%`);
    const i = values.length;
    conditions.push(`(g.name ILIKE $${i} OR g.developer ILIKE $${i} OR g.publisher ILIKE $${i})`);
  }
  if (genres.length > 0) {
    values.push(genres);
    conditions.push(`g.genres && $${values.length}::text[]`); // มีแนวใดแนวหนึ่งที่เลือก
  }
  if (year) {
    values.push(year);
    conditions.push(`g.release_year = $${values.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return { where, values };
}

// READ: รายการเกม + ค้นหา กรอง เรียง แบ่งหน้า
async function findAll({ q, genres, year, sort, period, page }) {
  const { where, values } = buildWhere({ q, genres, year });
  const players = period === "all" ? "p.total_players" : "p.recent_players";
  const offset = (page - 1) * PAGE_SIZE;

  const listSql = `
    SELECT g.appid, g.name, g.cover_url, g.header_url, g.genres, g.release_year,
           COALESCE(r.review_count, 0)::int AS review_count,
           r.avg_rating::float               AS avg_rating,
           COALESCE(${players}, 0)::int      AS players
    FROM games g
    LEFT JOIN (${REVIEW_STATS}) r ON r.appid = g.appid
    LEFT JOIN (${PLAYER_STATS}) p ON p.appid = g.appid
    ${where}
    ORDER BY ${SORTS[sort]}
    LIMIT $${values.length + 1} OFFSET $${values.length + 2}`;

  const countSql = `SELECT COUNT(*)::int AS total FROM games g ${where}`;

  const [list, count] = await Promise.all([
    pool.query(listSql, [...values, PAGE_SIZE, offset]),
    pool.query(countSql, values),
  ]);

  const total = count.rows[0].total;
  return {
    games: list.rows,
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

// READ: ตัวเลือกในแถบตัวกรอง (แนวเกมพร้อมจำนวน, ปีที่มีเกม)
async function getFilterOptions() {
  const [genres, years] = await Promise.all([
    pool.query(`
      SELECT genre AS name, COUNT(*)::int AS count
      FROM games, unnest(genres) AS genre
      GROUP BY genre
      ORDER BY count DESC, name ASC`),
    pool.query(`
      SELECT DISTINCT release_year AS year
      FROM games
      WHERE release_year IS NOT NULL
      ORDER BY year DESC`),
  ]);

  return {
    genres: genres.rows,
    years: years.rows.map((row) => row.year),
  };
}

// READ: เกมเดียว (ใช้ใน popup Game detail)
async function findById(appid) {
  const { rows } = await pool.query(
    `
    SELECT g.*,
           COALESCE(r.review_count, 0)::int   AS review_count,
           r.avg_rating::float                AS avg_rating,
           COALESCE(p.recent_players, 0)::int AS recent_players,
           COALESCE(p.total_players, 0)::int  AS total_players
    FROM games g
    LEFT JOIN (${REVIEW_STATS}) r ON r.appid = g.appid
    LEFT JOIN (${PLAYER_STATS}) p ON p.appid = g.appid
    WHERE g.appid = $1`,
    [appid],
  );
  return rows[0] ?? null;
}

module.exports = { SORTS, findAll, getFilterOptions, findById };
