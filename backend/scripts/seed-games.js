// ดึงข้อมูลเกมจาก Steam Store แล้ว upsert ลงตาราง games
//
//   npm run seed             ดึงจาก Steam แล้วบันทึกลง database (ใช้ DATABASE_URL ใน backend/.env)
//   npm run seed:dry         ดึงจาก Steam แล้วแสดงผลเฉยๆ ไม่บันทึก (ไม่ต้องมี DB)
//   npm run seed -- 570 730  เพิ่มเฉพาะ appid ที่ระบุ
//
// รันซ้ำได้: เกมที่มีอยู่แล้วจะถูกอัปเดต ไม่ซ้ำ

"use strict";

require("dotenv").config({ quiet: true });

// เกมในดีไซน์ Figma อยู่บนสุด ที่เหลือเป็นเกมยอดนิยมหลายแนว
const APP_IDS = [
  // ในดีไซน์
  1903340, // Clair Obscur: Expedition 33
  1145350, // Hades II
  367520, // Hollow Knight
  1245620, // Elden Ring
  632470, // Disco Elysium
  1091500, // Cyberpunk 2077
  2379780, // Balatro
  413150, // Stardew Valley
  2622380, // Elden Ring Nightreign
  // RPG / Action
  1086940, 292030, 374320, 814380, 1174180, 1593500, 2358720, 489830, 377160,
  990080, 1687950, 2161700, 524220, 582010, 2246340, 1328670, 2344520, 1462040,
  1817070, 1817190,
  // Indie / Roguelike / Metroidvania
  1145360, 1030300, 504230, 268910, 588650, 646570, 1794680, 1868140, 753640,
  391540, 1150690, 1332010, 1057090, 387290,
  // Horror / Story
  2050650, 883710, 1196590, 1222140, 1888930,
  // Strategy / Simulation
  294100, 427520, 1158310, 281990, 289070, 1295660, 394360, 1142710, 1222670,
  // Co-op / Multiplayer
  1426210, 892970, 1966720, 553850, 1623730, 252490, 2183900, 1621690,
  // Free to play / Classics
  570, 730, 1172470, 230410, 620, 400, 220, 546560, 105600, 271590,
  // เกมยอดนิยมบน Steam (เรียงตามจำนวนผู้เล่นจาก SteamSpy, รีวิวบวก 70% ขึ้นไป)
  440, 304930, 2767030, 359550, 4000, 550, 945360, 236390, 242760, 1085660,
  291550, 238960, 438100, 10, 4115450, 552990, 899770, 227300, 739630, 322170,
  381210, 346110, 250900, 218620, 284160, 322330, 239140, 108600, 3241660, 648800,
  548430, 444090, 3164500, 1326470, 526870, 1203220, 261550, 49520, 72850, 477160,
  240, 444200, 70, 204360, 386360, 219990, 1407200, 1046930, 304050, 550650,
  532210, 80, 960090, 264710, 221100, 1118200, 1172620, 275850, 1237970, 251570,
  632360, 698780, 976730, 1144200, 1229490, 700330, 107410, 3240220, 22380, 255710,
  518790, 1238840, 435150, 782330, 319630, 203160, 1238810, 594650, 12210, 813780,
  393380, 508440, 311210, 534380, 262060, 244210, 8930, 391220, 601150, 306130,
  387990, 8870, 677620, 1304930, 2709570, 674940, 376210, 286690, 447040, 236850,
  222880, 223710, 356190, 552500, 761890, 588430, 629760, 962130, 224260, 268500,
  1286830, 240720, 218230, 241930, 489520, 728880, 500, 231430, 363970, 238460,
  233450, 386180, 1049590, 206420, 55230, 333930, 219640, 223750, 109600, 225840,
  7670, 211500, 630, 300, 232770, 278360, 270880, 812140, 379720, 552520,
  3590, 433340, 1172380, 457140, 48700, 1092790, 362890, 1289310, 1167630, 379430,
  2527500, 220200, 223470, 1222680, 1313140, 361420, 220240, 219150, 2835570, 412020,
  323190, 208650, 516750, 397540, 671860, 774171, 238320, 582160, 305620, 233860,
  570940, 219740, 1203620, 244850, 848450, 581320, 225540, 613100, 1454400, 418370,
  383870, 686810, 1217060, 1366540, 683320, 1361210, 460930, 635260, 594570, 211820,
  1030840, 952060, 881100, 1237950, 1259420, 976310, 232090, 823130, 282070, 311690,
  977950, 254700, 636480, 703080, 513710, 2670630, 20900, 20920, 335300, 239030,
  // เกมที่อยู่ในคลัง Steam ของสมาชิก (ให้กดเปิด popup จากหน้าโปรไฟล์ได้)
  578080, 714010, 1422450, 2669320, 2357570, 2138720, 1568590, 1934780, 1058450, 4704690,
  2507950, 2073850, 1997040, 1607250, 407530, 2195250, 1507190, 1446780, 1056600, 582660,
];

const DELAY_MS = 1500; // Steam จำกัดประมาณ 200 request ต่อ 5 นาที
const TIMEOUT_MS = 15000; // request ไหนค้างเกินนี้ให้ข้ามไป ไม่งั้นสคริปต์ค้างทั้งตัว
const dryRun = process.argv.includes("--dry-run");
const cliIds = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
const appIds = [...new Set(cliIds.length ? cliIds : APP_IDS)];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanText(html = "") {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();
}

// รูปปกแนวตั้ง: บางเกมไม่มีไฟล์นี้ ให้เช็กก่อน (ไม่มีก็ปล่อยว่าง หน้าเว็บจะใช้ header_url แทน)
async function findCover(appid) {
  const base = `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}`;
  for (const file of ["library_600x900.jpg", "library_600x900_2x.jpg"]) {
    const res = await fetch(`${base}/${file}`, {
      method: "HEAD",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) return `${base}/${file}`;
  }
  return null;
}

async function fetchGame(appid) {
  const url = `https://store.steampowered.com/api/appdetails?appids=${appid}&l=english&cc=us`;
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (res.status === 429) throw new Error("Steam rate limit (429): รอสักครู่แล้วรันใหม่");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const json = await res.json();
  const entry = json?.[appid];
  if (!entry?.success) throw new Error("ไม่พบเกมนี้ใน Steam Store");
  const d = entry.data;
  if (d.type !== "game") throw new Error(`ไม่ใช่เกม (type: ${d.type})`);

  const year = d.release_date?.date?.match(/\b(19|20)\d{2}\b/)?.[0];
  return {
    appid,
    name: d.name,
    short_description: cleanText(d.short_description) || null,
    header_url: d.header_image ?? null,
    cover_url: await findCover(appid),
    genres: (d.genres ?? []).map((g) => g.description),
    release_year: year ? Number(year) : null,
    developer: d.developers?.[0] ?? null,
    publisher: d.publishers?.[0] ?? null,
  };
}

// บันทึกลงตาราง games: ถ้ามี appid อยู่แล้วให้อัปเดตแทน (INSERT ... ON CONFLICT)
async function saveGames(games) {
  const pool = require("../config/db");
  const sql = `
    INSERT INTO games (appid, name, short_description, header_url, cover_url,
                       genres, release_year, developer, publisher)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    ON CONFLICT (appid) DO UPDATE SET
      name = EXCLUDED.name,
      short_description = EXCLUDED.short_description,
      header_url = EXCLUDED.header_url,
      cover_url = EXCLUDED.cover_url,
      genres = EXCLUDED.genres,
      release_year = EXCLUDED.release_year,
      developer = EXCLUDED.developer,
      publisher = EXCLUDED.publisher`;

  // ทำใน transaction: ถ้าพังกลางทาง จะไม่มีเกมไหนถูกบันทึกครึ่งๆ กลางๆ
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const g of games) {
      await client.query(sql, [
        g.appid, g.name, g.short_description, g.header_url, g.cover_url,
        g.genres, g.release_year, g.developer, g.publisher,
      ]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

async function main() {
  // เช็กก่อนเริ่มดึง จะได้ไม่ต้องรอหลายนาทีแล้วค่อยรู้ว่าบันทึกไม่ได้
  if (!dryRun && !process.env.DATABASE_URL) {
    console.error(
      "✘ ไม่พบ DATABASE_URL ใน backend/.env\n" +
        "  ใส่ค่าก่อน หรือใช้ npm run seed:dry เพื่อดูข้อมูลโดยไม่บันทึก",
    );
    process.exit(1);
  }

  console.log(`${dryRun ? "[dry run] " : ""}ดึงข้อมูล ${appIds.length} เกมจาก Steam (~${Math.ceil((appIds.length * DELAY_MS) / 60000)} นาที)\n`);

  const games = [];
  const failed = [];
  for (const [i, appid] of appIds.entries()) {
    const n = `[${String(i + 1).padStart(2)}/${appIds.length}]`;
    try {
      const game = await fetchGame(appid);
      games.push(game);
      console.log(`${n} ✔ ${game.name} (${game.release_year ?? "?"}) ${game.genres.join(", ")}${game.cover_url ? "" : "  ⚠ ไม่มีปกแนวตั้ง"}`);
    } catch (err) {
      failed.push(appid);
      console.log(`${n} ✘ ${appid}: ${err.message}`);
    }
    if (i < appIds.length - 1) await sleep(DELAY_MS);
  }

  console.log(`\nสำเร็จ ${games.length} เกม, ไม่สำเร็จ ${failed.length}${failed.length ? ` (${failed.join(", ")})` : ""}`);
  console.log(`ไม่มีปกแนวตั้ง ${games.filter((g) => !g.cover_url).length} เกม`);

  if (dryRun) {
    console.log("\nตัวอย่างข้อมูลที่จะบันทึก:\n", JSON.stringify(games[0], null, 2));
    return;
  }

  try {
    await saveGames(games);
  } catch (error) {
    console.error("\n✘ บันทึกลง database ไม่สำเร็จ:", error.message);
    if (error.code === "42P01") console.error("  ยังไม่ได้รัน backend/supabase/schema.sql ใน SQL Editor");
    process.exit(1);
  }
  console.log(`\n✔ บันทึก ${games.length} เกมลงตาราง games แล้ว`);
}

main();
