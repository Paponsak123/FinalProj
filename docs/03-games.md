# 3. หน้า Games + popup Game detail

## ทำอะไรไปแล้ว

หน้า `/games` ตาม Figma ("Goodbye, endless scrolling.") ใช้ข้อมูลจริง 285 เกมจาก database

- **ค้นหา** ชื่อเกม / ผู้พัฒนา / ผู้จัดจำหน่าย (พิมพ์แล้วรอ 0.4 วินาทีค่อยค้น)
- **กรองแนวเกม** (เลือกได้หลายแนว) และ **ปีที่ออก** — ตัวเลือกดึงจากเกมที่มีจริง พร้อมจำนวน
- **เรียง** 5 แบบ: Most played, Top rated, Most reviewed, Newest, A–Z
- **แท็บช่วงเวลา** Last 2 weeks / All time (นับคนเล่นจาก Steam ของผู้ใช้)
- **แบ่งหน้า** หน้าละ 8 เกม
- การ์ดเกม: อันดับ, ปก, ชื่อ, ปี, แนว, ★ คะแนนเฉลี่ย, จำนวนคนเล่น, ปุ่ม **+** (เขียนรีวิว)
- **popup Game detail**: กดการ์ดแล้วเปิดรายละเอียดเกม
- รองรับจอมือถือ

## ไฟล์ที่เกี่ยวข้อง

| ฝั่ง | ไฟล์ | หน้าที่ |
|---|---|---|
| backend | `routes/games.js` | 3 route ของเกม |
| backend | `models/Game.js` | SQL: รายการเกม, ตัวเลือกตัวกรอง, เกมเดียว |
| backend | `utils/validation.js` → `parseGameQuery` | ตรวจค่าจาก URL |
| frontend | `app/games/page.tsx` | หน้า Games (Server Component) |
| frontend | `lib/games-query.ts` | อ่าน/สร้าง URL ของหน้า Games |
| frontend | `lib/api/games.ts` | ฟังก์ชันเรียก API |
| frontend | `components/game/GameFilters.tsx` | แถบตัวกรองซ้าย (แนว + ปี) |
| frontend | `components/game/GameSearchSort.tsx` | ช่องค้นหา + เลือกการเรียง |
| frontend | `components/game/PeriodTabs.tsx` | แท็บ Last 2 weeks / All time + จำนวนเกมที่เจอ |
| frontend | `components/game/GameCard.tsx` | การ์ดเกม |
| frontend | `components/game/Pagination.tsx` | เลขหน้า |
| frontend | `components/game/GameDetailModal.tsx` | popup Game detail |

## API

| Method | Path | ส่งกลับ |
|---|---|---|
| GET | `/api/games?q&genre&year&sort&period&page` | `{ games, total, page, pageSize, totalPages }` |
| GET | `/api/games/filters` | `{ genres: [{ name, count }], years: [...] }` |
| GET | `/api/games/:appid` | ข้อมูลเกม + `review_count`, `avg_rating`, `recent_players`, `total_players` |

## ทำงานยังไง

### 1. ทุกอย่างอยู่ใน URL

```
/games?q=souls&genre=RPG&genre=Action&year=2022&sort=rating&period=all&page=2
```

| ค่า | ความหมาย | ไม่ใส่ = |
|---|---|---|
| `q` | คำค้นหา | ไม่ค้น |
| `genre` | แนวเกม (ใส่ซ้ำได้หลายตัว) | ทุกแนว |
| `year` | ปีที่ออก | ทุกปี |
| `sort` | `popular` / `rating` / `reviews` / `newest` / `name` | `popular` |
| `period` | `recent` (2 สัปดาห์) / `all` | `recent` |
| `page` | เลขหน้า | 1 |
| `game` | appid ของเกมที่เปิด popup detail | ไม่เปิด |
| `write` | appid ของเกมที่เปิด popup เขียนรีวิว | ไม่เปิด |

เปลี่ยนตัวกรอง = เปลี่ยน URL (`router.push`) → Next.js โหลดหน้าใหม่ฝั่ง server → ได้ผลใหม่
`lib/games-query.ts` มี `parseGameQuery` (URL → object) และ `gamesHref` (object → URL) ใช้คู่กัน

### 2. SQL ของรายการเกม (`Game.findAll`)

```sql
SELECT g.appid, g.name, ..., review_count, avg_rating, players
FROM games g
LEFT JOIN (คะแนนเฉลี่ย + จำนวนรีวิว จากตาราง reviews) r
LEFT JOIN (จำนวนคนเล่น จากตาราง user_games) p
WHERE  (ชื่อ / ผู้พัฒนา / ผู้จัดจำหน่าย ILIKE $1)    -- ค้นหา
  AND  g.genres && $2::text[]                       -- มีแนวใดแนวหนึ่งที่เลือก
  AND  g.release_year = $3
ORDER BY <เลือกจาก SORTS เท่านั้น>
LIMIT 8 OFFSET (page - 1) * 8
```

- **คะแนนเฉลี่ย** = `ROUND(AVG(rating), 1)` จากรีวิวทั้งหมดของเกม
- **คนเล่น** = นับผู้ใช้ใน `user_games` ที่ `playtime_2weeks > 0` (Last 2 weeks) หรือ `playtime_minutes > 0` (All time)
  → ตอนนี้เป็น 0 ทุกเกม เพราะยังไม่ได้ทำฟีเจอร์เชื่อม Steam
- คำค้นหามี `%` หรือ `_` จะถูก escape ก่อน (ไม่ให้กลายเป็น wildcard)
- นับจำนวนทั้งหมด (`COUNT(*)`) พร้อมกันด้วย `Promise.all` เพื่อทำเลขหน้า

### 3. popup Game detail

```
กดการ์ด  →  URL เป็น /games?...&game=1245620
          →  page.tsx เห็น ?game= แล้วเรียก GET /api/games/1245620
          →  แสดง <GameDetailModal>
กด X / Esc / นอกกรอบ  →  กลับไป URL เดิม (ไม่มี ?game=)  ตัวกรองไม่หาย
```

ข้างใน popup: ปก, ชื่อ, ★ คะแนน, About the game, Developer / Publisher / แนว / ปี และปุ่ม
- **Write a review** (ใน Figma ชื่อ Add to my games) → เปิด popup เขียนรีวิวเกมนี้ (`?write=appid`) ดู [04-write-review.md](04-write-review.md)
- **View reviews (n)** → ไปหน้า `/reviews?game=appid` ดู [05-reviews-page.md](05-reviews-page.md)

### 4. ปกเกม

- ใช้ปกแนวตั้งของ Steam (`library_600x900.jpg`) — `lib/cover.ts` เปลี่ยนเป็นไฟล์ `_2x` ที่คมกว่า
- เกมที่ไม่มีปกแนวตั้ง ใช้รูปแนวนอน (`header_url`) วางกลางการ์ดแทน
- อนุญาตโดเมนรูปของ Steam ไว้ใน `next.config.ts` (`remotePatterns`)

## หมายเหตุ

- ข้อมูลและตัวกรองยึดตาม Steam/database จริง (Figma เป็นแค่ต้นแบบหน้าตา)
- จำนวนคนเล่นจะมีตัวเลขจริงหลังทำฟีเจอร์เชื่อม Steam
