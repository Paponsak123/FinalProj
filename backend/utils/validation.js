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

module.exports = { toInt, parseGameQuery };
