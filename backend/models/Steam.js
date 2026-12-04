"use strict";

const pool = require("../config/db");

// READ: สถานะ Steam ของผู้ใช้ + สรุปจาก user_games
async function findStatus(userId) {
  const { rows } = await pool.query(
    `SELECT p.steam_id,
            p.steam_synced_at,
            COUNT(ug.appid)::int                                         AS game_count,
            COUNT(ug.appid) FILTER (WHERE ug.playtime_minutes > 0)::int  AS played_count,
            ROUND(COALESCE(SUM(ug.playtime_minutes), 0) / 60.0, 1)::float AS total_hours,
            ROUND(COALESCE(SUM(ug.playtime_2weeks), 0) / 60.0, 1)::float  AS recent_hours
     FROM profiles p
     LEFT JOIN user_games ug ON ug.user_id = p.id
     WHERE p.id = $1
     GROUP BY p.id`,
    [userId],
  );
  return rows[0] ?? null;
}

// UPDATE: ผูก SteamID กับบัญชี แล้วบันทึกเกมทั้งหมดใน transaction เดียว
// steam_id ซ้ำกับบัญชีอื่น = error 23505 (route ตอบ 409)
async function link(userId, steamId, games) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`UPDATE profiles SET steam_id = $2 WHERE id = $1`, [userId, steamId]);
    await replaceGames(client, userId, games);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// UPDATE: sync เกมใหม่ (กด Sync now)
async function sync(userId, games) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await replaceGames(client, userId, games);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// DELETE: เลิกเชื่อม Steam ลบเกมทั้งหมด และเอาป้าย Verified ออกจากรีวิว
async function unlink(userId) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`UPDATE profiles SET steam_id = NULL, steam_synced_at = NULL WHERE id = $1`, [
      userId,
    ]);
    await client.query(`DELETE FROM user_games WHERE user_id = $1`, [userId]);
    await reverifyReviews(client, userId);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// ลบเกมเดิมแล้วใส่ชุดใหม่จาก Steam (ส่งเป็น array ทีละคอลัมน์ + unnest = insert ทีเดียวทุกแถว)
async function replaceGames(client, userId, games) {
  await client.query(`DELETE FROM user_games WHERE user_id = $1`, [userId]);

  if (games.length > 0) {
    await client.query(
      `INSERT INTO user_games (user_id, appid, name, playtime_minutes, playtime_2weeks, last_played_at)
       SELECT $1, * FROM unnest($2::int[], $3::text[], $4::int[], $5::int[], $6::timestamptz[])
       ON CONFLICT (user_id, appid) DO NOTHING`,
      [
        userId,
        games.map((g) => g.appid),
        games.map((g) => g.name),
        games.map((g) => g.playtime_minutes),
        games.map((g) => g.playtime_2weeks),
        games.map((g) => g.last_played_at),
      ],
    );
  }

  await client.query(`UPDATE profiles SET steam_synced_at = now() WHERE id = $1`, [userId]);
  await reverifyReviews(client, userId);
}

// ให้ trigger reviews_verification คำนวณป้าย Verified + ชั่วโมงเล่นของรีวิวเก่าใหม่
// (ล้าง hours_played ก่อน เพราะชั่วโมงในรีวิวมาจาก Steam เท่านั้น)
async function reverifyReviews(client, userId) {
  await client.query(`UPDATE reviews SET hours_played = NULL WHERE user_id = $1`, [userId]);
}

module.exports = { findStatus, link, sync, unlink };
