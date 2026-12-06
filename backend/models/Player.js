"use strict";

const pool = require("../config/db");

async function findByUsername(username, viewerId = null) {
  const cleanUsername = username.replace(/^@/, "").toLowerCase();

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
       (SELECT COUNT(*)::int FROM public.follows f WHERE f.following_id = p.id) AS followers_count,
       (SELECT COUNT(*)::int FROM public.follows f WHERE f.follower_id = p.id) AS following_count,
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

  let isFollowing = false;
  if (viewerId && viewerId !== player.id) {
    const followCheck = await pool.query(
      `SELECT 1 FROM public.follows WHERE follower_id = $1 AND following_id = $2`,
      [viewerId, player.id]
    );
    isFollowing = followCheck.rowCount > 0;
  }

  const [favoritesRes, recentlyPlayedRes, allGamesRes, recentReviewsRes] = await Promise.all([
    // 1. Top 5 favorite games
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
    // 2. เกมที่เล่นล่าสุด 6 เกม (สำหรับหน้า Overview)
    pool.query(
      `SELECT
         ug.appid,
         COALESCE(g.name, ug.name, 'Unknown Game') AS title,
         g.cover_url AS image,
         (g.appid IS NOT NULL) AS in_catalog,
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
    // 3. เกมทั้งหมดที่ user มีใน Steam (สำหรับแท็บ Games)
    pool.query(
      `SELECT
         ug.appid,
         COALESCE(g.name, ug.name, 'Unknown Game') AS title,
         g.cover_url AS image,
         (g.appid IS NOT NULL) AS in_catalog,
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
       ORDER BY ug.playtime_minutes DESC, ug.last_played_at DESC NULLS LAST, title ASC`,
      [player.id]
    ),
    // 4. รีวิวทั้งหมดของ user
    pool.query(
      `SELECT
         r.id::int AS id,
         r.user_id,
         r.appid,
         r.rating,
         r.body AS content,
         r.hours_played::float AS hours_played,
         r.is_spoiler,
         r.is_verified,
         r.created_at,
         r.updated_at,
         TO_CHAR(r.created_at, 'DD Mon') AS date,
         g.name AS game,
         UPPER(g.name) AS cover_text,
         g.release_year AS year,
         g.cover_url AS cover,
         COALESCE(g.genres, '{}') AS genres,
         p.username AS user,
         p.display_name,
         p.avatar_url AS avatar,
         r.like_count::int AS like_count,
         r.comment_count::int AS comment_count
       FROM public.reviews_with_counts r
       JOIN public.games g ON g.appid = r.appid
       JOIN public.profiles p ON p.id = r.user_id
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC
       LIMIT 100`,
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
    is_following: isFollowing,
    is_owner: viewerId === player.id,
    stats: {
      games_played: player.games_played,
      reviews: player.reviews_count,
      followers: player.followers_count,
      following: player.following_count,
    },
    top_favorites: favoritesRes.rows,
    recently_played: recentlyPlayedRes.rows,
    games: allGamesRes.rows,
    recent_reviews: recentReviewsRes.rows,
  };
}

async function follow(followerId, targetUsername) {
  const cleanUsername = targetUsername.replace(/^@/, "").toLowerCase();
  const targetRes = await pool.query(
    `SELECT id FROM public.profiles WHERE LOWER(username) = $1`,
    [cleanUsername]
  );
  if (targetRes.rowCount === 0) return null;

  const targetId = targetRes.rows[0].id;
  if (followerId === targetId) return { self: true };

  await pool.query(
    `INSERT INTO public.follows (follower_id, following_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [followerId, targetId]
  );

  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS n FROM public.follows WHERE following_id = $1`,
    [targetId]
  );
  return { following: true, followers: countRes.rows[0].n };
}

async function unfollow(followerId, targetUsername) {
  const cleanUsername = targetUsername.replace(/^@/, "").toLowerCase();
  const targetRes = await pool.query(
    `SELECT id FROM public.profiles WHERE LOWER(username) = $1`,
    [cleanUsername]
  );
  if (targetRes.rowCount === 0) return null;

  const targetId = targetRes.rows[0].id;
  await pool.query(
    `DELETE FROM public.follows WHERE follower_id = $1 AND following_id = $2`,
    [followerId, targetId]
  );

  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS n FROM public.follows WHERE following_id = $1`,
    [targetId]
  );
  return { following: false, followers: countRes.rows[0].n };
}

async function getFollowList(username, type, viewerId = null) {
  const cleanUsername = username.replace(/^@/, "").toLowerCase();
  const targetRes = await pool.query(
    `SELECT id FROM public.profiles WHERE LOWER(username) = $1`,
    [cleanUsername]
  );
  if (targetRes.rowCount === 0) return null;
  const targetId = targetRes.rows[0].id;

  const isFollowers = type === "followers";
  const joinCondition = isFollowers
    ? "p.id = f.follower_id WHERE f.following_id = $1"
    : "p.id = f.following_id WHERE f.follower_id = $1";

  const { rows } = await pool.query(
    `SELECT
       p.id,
       p.username,
       COALESCE(p.display_name, p.username) AS name,
       p.avatar_url AS avatar,
       COALESCE(p.bio, '') AS bio,
       CASE
         WHEN $2::uuid IS NOT NULL AND EXISTS (
           SELECT 1 FROM public.follows f2
           WHERE f2.follower_id = $2::uuid AND f2.following_id = p.id
         ) THEN true
         ELSE false
       END AS is_following,
       ($2::uuid IS NOT NULL AND p.id = $2::uuid) AS is_self
     FROM public.follows f
     JOIN public.profiles p ON ${joinCondition}
     ORDER BY p.display_name ASC NULLS LAST, p.username ASC`,
    [targetId, viewerId || null]
  );

  return rows;
}

async function searchGames(query) {
  const keyword = (query || "").trim();
  const { rows } = await pool.query(
    `SELECT
       appid,
       name,
       release_year AS year,
       cover_url AS image,
       avg_rating
     FROM public.games_with_stats
     WHERE ($1 = '' OR name ILIKE '%' || $1 || '%')
     ORDER BY recent_players DESC, review_count DESC, name ASC
     LIMIT 12`,
    [keyword]
  );
  return rows;
}

async function setFavorite(userId, position, appid) {
  try {
    await pool.query(
      `INSERT INTO public.favorites (user_id, position, appid)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, position)
       DO UPDATE SET appid = EXCLUDED.appid`,
      [userId, position, appid]
    );
  } catch (err) {
    if (err.code === "23505") {
      return { duplicate: true };
    }
    throw err;
  }

  const { rows } = await pool.query(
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
     WHERE f.user_id = $1 AND f.position = $2`,
    [userId, position]
  );

  return rows[0] || null;
}

async function removeFavorite(userId, position) {
  const { rowCount } = await pool.query(
    `DELETE FROM public.favorites WHERE user_id = $1 AND position = $2`,
    [userId, position]
  );
  return rowCount > 0;
}

async function updateProfile(userId, { display_name, bio, avatar_url, banner_url }) {
  const { rows } = await pool.query(
    `UPDATE public.profiles
     SET
       display_name = $2,
       bio = $3,
       avatar_url = $4,
       banner_url = $5
     WHERE id = $1
     RETURNING id, username, display_name, bio, avatar_url, banner_url`,
    [
      userId,
      display_name || null,
      bio || null,
      avatar_url || null,
      banner_url || null,
    ]
  );
  return rows[0] || null;
}

module.exports = {
  findByUsername,
  follow,
  unfollow,
  getFollowList,
  searchGames,
  setFavorite,
  removeFavorite,
  updateProfile,
};