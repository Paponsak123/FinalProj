"use strict";

const pool = require("../config/db");

async function getDiscoverData() {
  const [spotlightRes, popularRes, reviewsRes, featuredPlayerRes] = await Promise.all([
    // 1. เกม Spotlight ในส่วน Hero 5 เกม (หมุนเปลี่ยนไปเรื่อยๆ) เลือกเกมยอดนิยมที่มีรูปแบนเนอร์แนวนอน header_url
    pool.query(
      `SELECT
         appid,
         name,
         header_url,
         cover_url,
         release_year,
         genres,
         avg_rating,
         review_count::int AS review_count,
         recent_players::int AS recent_players
       FROM public.games_with_stats
       WHERE header_url IS NOT NULL
       ORDER BY recent_players DESC, review_count DESC, avg_rating DESC NULLS LAST
       LIMIT 5`
    ),

    // 2. Popular This Week (6 เกม)
    pool.query(
      `SELECT
         appid,
         name,
         UPPER(name) AS short_title,
         release_year,
         cover_url,
         avg_rating,
         review_count::int AS review_count,
         recent_players::int AS recent_players
       FROM public.games_with_stats
       ORDER BY recent_players DESC, review_count DESC, avg_rating DESC NULLS LAST
       LIMIT 6`
    ),

    // 3. From The Community (รีวิวเด่น 2 รายการล่าสุด/ยอดนิยม)
    pool.query(
      `SELECT
         r.id,
         r.appid,
         r.rating,
         r.body AS content,
         r.hours_played,
         TO_CHAR(r.created_at, 'DD Mon') AS time_ago,
         g.name AS game,
         UPPER(g.name) AS cover_text,
         g.release_year AS year,
         g.cover_url AS cover,
         p.username AS user,
         p.avatar_url AS avatar,
         r.like_count::int AS likes,
         r.comment_count::int AS comments
       FROM public.reviews_with_counts r
       JOIN public.games g ON g.appid = r.appid
       JOIN public.profiles p ON p.id = r.user_id
       ORDER BY r.like_count DESC, r.created_at DESC
       LIMIT 2`
    ),

    // 4. Featured Player ด้านขวา (เลือกผู้เล่นที่มีเกมใน favorites หรือมีรีวิว)
    pool.query(
      `SELECT
         p.id,
         p.username,
         COALESCE(p.display_name, p.username) AS name,
         p.avatar_url AS avatar,
         p.bio,
         (SELECT COUNT(*)::int FROM public.user_games ug WHERE ug.user_id = p.id) AS games_played,
         (SELECT COUNT(*)::int FROM public.reviews r WHERE r.user_id = p.id) AS reviews_count,
         (SELECT COUNT(*)::int FROM public.favorites f WHERE f.user_id = p.id) AS favorites_count
       FROM public.profiles p
       ORDER BY favorites_count DESC, reviews_count DESC, p.created_at ASC
       LIMIT 1`
    ),
  ]);

  // ดึงปกเกม Top 4 ของ Featured Player
  let featuredPlayer = featuredPlayerRes.rows[0] || null;
  if (featuredPlayer) {
    const favCovers = await pool.query(
      `SELECT g.appid, g.name, g.cover_url
       FROM public.favorites f
       JOIN public.games g ON g.appid = f.appid
       WHERE f.user_id = $1
       ORDER BY f.position ASC
       LIMIT 4`,
      [featuredPlayer.id]
    );
    featuredPlayer.favorites = favCovers.rows;
  }

  return {
    spotlight: spotlightRes.rows[0] || null,
    spotlights: spotlightRes.rows,
    popular_games: popularRes.rows,
    community_reviews: reviewsRes.rows,
    featured_player: featuredPlayer,
  };
}

module.exports = { getDiscoverData };