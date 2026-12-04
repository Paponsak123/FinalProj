"use strict";

const { SORTS } = require("../models/Game");

// แปลงค่าใน URL ให้เป็นเลขจำนวนเต็มที่อยู่ในช่วง ถ้าไม่ใช่ให้ได้ null
function toInt(value, min, max) {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

// ?genre=RPG&genre=Indie จะได้ array ส่วน ?genre=RPG ได้ string ทำให้เป็น array เสมอ
function toArray(value) {
  if (value === undefined) return [];
  return (Array.isArray(value) ? value : [value]).filter((v) => typeof v === "string" && v);
}

// ตรวจและจัดรูป query ของ GET /api/games
function parseGameQuery(query) {
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";

  return {
    q,
    genres: toArray(query.genre).slice(0, 20),
    year: toInt(query.year, 1970, 2100),
    sort: Object.hasOwn(SORTS, query.sort) ? query.sort : "popular",
    period: query.period === "all" ? "all" : "recent",
    page: toInt(query.page, 1, 10000) ?? 1,
  };
}

// ตรวจข้อมูลรีวิวที่ส่งมากับ POST / PUT
// (ไม่รับชั่วโมงเล่นจากฟอร์ม ชั่วโมงมาจาก Steam เท่านั้น)
// คืน { data } ถ้าถูกต้อง หรือ { error } ถ้ามีอะไรผิด
function parseReviewBody(body, { requireAppid }) {
  const appid = toInt(body.appid, 1, 2147483647);
  const rating = toInt(body.rating, 1, 5);
  const text = typeof body.body === "string" ? body.body.trim() : "";

  if (requireAppid && !appid) return { error: "กรุณาเลือกเกม" };
  if (!rating) return { error: "กรุณาให้ดาว 1–5 ดวง" };
  if (text.length < 1 || text.length > 5000) return { error: "รีวิวต้องยาว 1–5,000 ตัวอักษร" };

  return {
    data: {
      appid,
      rating,
      body: text,
      is_spoiler: body.is_spoiler === true,
    },
  };
}

// อ่านตัวกรองของ GET /api/reviews (ค่าไม่ถูกต้อง = ไม่กรอง)
function parseReviewQuery(query) {
  const since = /^\d{4}-(0[1-9]|1[0-2])$/.test(query.since ?? "") ? query.since : null; // เช่น "2026-10"
  return {
    appid: toInt(query.appid, 1, 2147483647),
    rating: toInt(query.rating, 1, 5),
    year: toInt(query.year, 1970, 2100),
    since,
    sort: query.sort === "loved" ? "loved" : "newest",
  };
}

module.exports = { toInt, parseGameQuery, parseReviewBody, parseReviewQuery };
