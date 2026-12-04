"use strict";

const pool = require("../config/db");

// ดึงข้อมูลโปรไฟล์ผู้เล่นครบทั้งหน้าตาม username
async function findByUsername(username, viewerId = null) {
  const cleanUsername = username.replace(/^@/, "").toLowerCase();

  // 1. ข้อมูลโปรไฟล์ + สถิติจากตารางจริง
  const profileRes = await pool.query(
    `SELECT
       p.id,
       p.username,
       COALESCE(p.display_name, p.username) AS name,
       p.avatar_url,
       p.banner_url,
       p.bio,
       p.steam_id,
       TO_CHAR(p.created_at, 'FMMonth YYYY') AS joined,
       (SELECT COUNT(*)::int FROM public.user_games ug WHERE ug.user_id = p.id) AS games_played,
       (SELECT COUNT(*)::int FROM public.reviews r WHERE r.user_id = p.id) AS reviews_count,
       (SELECT COUNT(*)::int FROM public.favorites f WHERE f.user_id = p.id) AS favorites_count,
       COALESCE((
         SELECT ROUND(SUM(ug.playtime_minutes) / 60.0, 1)
         FROM public.user_games ug
         WHERE ug.user_id = p.id
       ), 0) AS total_hours,
       COALESCE((
         SELECT ROUND(SUM(ug.playtime_2weeks) / 60.0, 1)
         FROM public.user_games ug
         WHERE ug.user_id = p.id
       ), 0) AS recent_two_weeks_hours
     FROM public.profiles p
     WHERE LOWER(p.username) = $1`,
    [cleanUsername]
  );

  if (profileRes.rowCount === 0) return null;
  const player = profileRes.rows[0];

  // 2. ดึง Top 5 favorites, Recently played และ Recent reviews พร้อมกัน
  const [favoritesRes, recentlyPlayedRes, recentReviewsRes] = await Promise.all([
    // Top 5 favorites (ช่อง 1-5)
    pool.query(
      `SELECT
         f.position,
         LPAD(f.position::text, 2, '0') AS rank,
         g.appid,
         g.name AS title,
         UPPER(g.name) AS short_title,
         g.release_year AS year,
         g.cover_url AS image,
         COALESCE(r.rating::numeric(2,1)::text, '-') AS rating,
         ROUND(COALESCE(ug.playtime_minutes, 0) / 60.0, 1) AS hours_played
       FROM public.favorites f
       JOIN public.games g ON g.appid = f.appid
       LEFT JOIN public.reviews r ON r.user_id = f.user_id AND r.appid = f.appid
       LEFT JOIN public.user_games ug ON ug.user_id = f.user_id AND ug.appid = f.appid
       WHERE f.user_id = $1
       ORDER BY f.position ASC
       LIMIT 5`,
      [player.id]
    ),

    // Recently played
    pool.query(
      `SELECT
         ug.appid,
         COALESCE(g.name, ug.name, 'Unknown Game') AS title,
         g.cover_url AS image,
         (ug.playtime_2weeks > 0) AS is_active,
         CASE WHEN ug.playtime_2weeks > 0 THEN 'Playing' ELSE 'Played' END AS status,
         TO_CHAR(ug.last_played_at, 'DD Mon') AS last_played,
         r.rating,
         ROUND(ug.playtime_minutes / 60.0, 1) AS total_hours,
         ROUND(ug.playtime_2weeks / 60.0, 1) AS recent_hours
       FROM public.user_games ug
       LEFT JOIN public.games g ON g.appid = ug.appid
       LEFT JOIN public.reviews r ON r.user_id = ug.user_id AND r.appid = ug.appid
       WHERE ug.user_id = $1
       ORDER BY ug.last_played_at DESC NULLS LAST, ug.playtime_2weeks DESC, ug.playtime_minutes DESC
       LIMIT 6`,
      [player.id]
    ),

    // Recent reviews (ดึงจาก view reviews_with_counts)
    pool.query(
      `SELECT
         r.id,
         r.appid,
         r.rating,
         r.body AS content,
         r.hours_played,
         r.is_spoiler,
         r.is_verified,
         TO_CHAR(r.created_at, 'DD Mon') AS date,
         g.name AS game,
         UPPER(g.name) AS cover_text,
         g.release_year AS year,
         g.cover_url AS cover,
         p.username AS user,
         p.avatar_url AS avatar,
         r.like_count::int AS like_count,
         r.comment_count::int AS comment_count
       FROM public.reviews_with_counts r
       JOIN public.games g ON g.appid = r.appid
       JOIN public.profiles p ON p.id = r.user_id
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC
       LIMIT 5`,
      [player.id]
    ),
  ]);

  return {
    id: player.id,
    name: player.name,
    username: player.username,
    avatar: player.avatar_url,
    banner: player.banner_url,
    bio: player.bio || "",
    joined: `Joined ${player.joined}`,
    steam_id: player.steam_id,
    steam_url: player.steam_id
      ? `https://steamcommunity.com/profiles/${player.steam_id}`
      : null,
    recent_two_weeks_hours: `${player.recent_two_weeks_hours} hours`,
    is_owner: viewerId === player.id,
    stats: {
      games_played: player.games_played,
      reviews: player.reviews_count,
      total_hours: Number(player.total_hours),
      favorites: player.favorites_count,
    },
    top_favorites: favoritesRes.rows,
    recently_played: recentlyPlayedRes.rows,
    recent_reviews: recentReviewsRes.rows,
  };
}

// ลบเกมออกจากช่อง Top 5 favorites ของตัวเอง (position 1-5)
async function removeFavorite(userId, position) {
  const { rowCount } = await pool.query(
    `DELETE FROM public.favorites WHERE user_id = $1 AND position = $2`,
    [userId, position]
  );
  return rowCount > 0;
}

module.exports = {
  findByUsername,
  removeFavorite,
};