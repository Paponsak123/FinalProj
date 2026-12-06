# 1. Backend (Express + PostgreSQL)

## ทำอะไรไปแล้ว

- สร้าง REST API ด้วย **Express 5** แบบ CommonJS (`require`) ตามโครงที่อาจารย์สอน (แบบโปรเจกต์ LapTest)
- ต่อ **PostgreSQL บน Supabase** ด้วยแพ็กเกจ `pg` และเขียน SQL เอง (ไม่ใช้ ORM)
- ทำ middleware เช็ก login, ตัวตรวจข้อมูลที่ส่งเข้ามา และสคริปต์ดึงข้อมูลเกมจาก Steam มาใส่ database

## โครงสร้างโฟลเดอร์

```
backend/
├── app.js                 จุดเริ่ม: ตั้งค่า middleware + รวม routes + เปิด server
├── config/db.js           ตัวต่อ database (pg Pool)
├── middleware/auth.js     requireLogin: เช็กว่า login แล้วหรือยัง
├── routes/                รับ request, ตรวจค่า, เรียก model, ส่ง JSON กลับ
│   ├── games.js
│   ├── reviews.js
│   ├── comments.js        คอมเมนต์ + like
│   └── users.js           /api/me
├── models/                SQL ทั้งหมดอยู่ที่นี่
│   ├── Game.js
│   ├── Review.js
│   ├── Comment.js
│   ├── Like.js
│   └── Profile.js
├── utils/validation.js    ตรวจ/แปลงค่าจาก URL และ body
├── scripts/seed-games.js  ดึงข้อมูลเกมจาก Steam มาใส่ตาราง games
└── supabase/schema.sql    โครงสร้างตารางทั้งหมด (รันใน Supabase SQL Editor)
```

**หน้าที่ของแต่ละชั้น**

- **route** = พนักงานหน้าร้าน: รับคำขอ, เช็กว่าข้อมูลครบไหม, ตอบกลับ (200 / 400 / 401 / 404 / 500)
- **model** = คนในครัว: รู้วิธีคุยกับ database (SQL) อย่างเดียว ไม่สนเรื่อง HTTP

## การต่อ database — `config/db.js`

```js
new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === "false" ? false : { rejectUnauthorized: false },
  max: 2,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 5_000,
});
pool.on("error", ...); // pooler ตัด connection ที่ว่างได้ ดักไว้ไม่ให้ node crash
```

- `Pool` = เปิดการเชื่อมต่อค้างไว้หลายเส้น ใช้ซ้ำได้ ไม่ต้องต่อใหม่ทุก request
- `max: 2` + `idleTimeoutMillis` = บน Vercel มี backend หลายตัวพร้อมกัน แต่ละตัวถือ connection น้อยๆ และคืนเร็ว
- `connectionTimeoutMillis` = ต่อ database ไม่ได้ภายใน 5 วินาทีให้ error เลย ไม่ค้างจน request timeout
- `DATABASE_URL` ใช้ **Transaction pooler (port 6543)** ทั้งบนเครื่องและบน Vercel (Supabase Dashboard > Connect > Transaction pooler)
  - ห้ามใช้ Session pooler (port 5432) บน Vercel: รับได้แค่ 15 connection พอคนใช้พร้อมกันจะเจอ `EMAXCONNSESSION max clients reached` แล้ว API error 500 แบบสุ่ม
  - แก้ `DATABASE_URL` ใน `.env` แล้ว ต้องไปแก้ใน Vercel (โปรเจกต์ `finalproj-api` > Settings > Environment Variables) แล้ว Redeploy ด้วย เพราะ `.env` ไม่ขึ้น Vercel

## ตารางใน database (`supabase/schema.sql`)

| ตาราง | เก็บอะไร |
|---|---|
| `profiles` | ข้อมูลผู้ใช้ (username, display_name, avatar, bio, steam_id) — สร้างอัตโนมัติตอนสมัคร |
| `games` | 305 เกมจาก Steam (ชื่อ, ปก, แนว, ปี, ผู้พัฒนา) |
| `reviews` | รีวิว: ดาว 1–5, ข้อความ, ชั่วโมงเล่น, สปอยล์, verified — **1 คนรีวิวได้ 1 ครั้งต่อเกม** |
| `review_likes` | ใคร like รีวิวไหน |
| `comments` | คอมเมนต์ใต้รีวิว |
| `comment_likes` | ใคร like คอมเมนต์ไหน |
| `user_games` | เกมใน Steam ของผู้ใช้ + ชั่วโมงเล่น (เขียนตอนเชื่อม / sync Steam) |
| `favorites` | Top 5 เกมโปรด (ยังไม่ได้ใช้) |

Trigger สำคัญ
- `on_auth_user_created` — สมัครสมาชิกแล้วสร้างแถวใน `profiles` ให้อัตโนมัติ
- `reviews_verification` — ก่อนบันทึกรีวิว ถ้ามีเกมนั้นใน `user_games` (และเคยเล่น) จะใส่ชั่วโมงจาก Steam และติด `is_verified = true`
- `reviews_updated_at`, `comments_updated_at` — อัปเดตเวลาแก้ไขให้เอง

## กติกาที่ใช้ทุก route

**1. กัน SQL injection** — ค่าจากผู้ใช้ส่งเป็น `$1, $2 ...` เสมอ ไม่เอาไปต่อ string

```js
pool.query("SELECT * FROM reviews WHERE id = $1", [id]);
```

ค่าที่ต้องต่อเข้า SQL จริง ๆ (เช่น ORDER BY) ต้องเลือกจากรายการที่เตรียมไว้เท่านั้น เช่น `SORTS` ใน `models/Game.js`

**2. ตรวจค่าก่อนใช้** — `utils/validation.js`

| ฟังก์ชัน | ใช้กับ |
|---|---|
| `toInt(value, min, max)` | แปลงเป็นเลขเต็มในช่วงที่กำหนด ผิด = `null` |
| `parseGameQuery` | ค่าจาก URL ของ `/api/games` |
| `parseReviewBody` | body ของการเขียน/แก้รีวิว |
| `parseReviewQuery` | ตัวกรองของ `/api/reviews` |

**3. `user_id` มาจาก token เสมอ** — ไม่รับจาก body เด็ดขาด (กันการปลอมตัวเป็นคนอื่น)

**4. แก้/ลบได้เฉพาะของตัวเอง** — ใส่เงื่อนไขใน SQL

```sql
UPDATE reviews SET ... WHERE id = $1 AND user_id = $2
```

ถ้าไม่ใช่ของเรา จะไม่มีแถวไหนถูกแก้ → ตอบ 404

**5. แปลง error ของ PostgreSQL เป็น HTTP status**

| code ของ Postgres | ความหมาย | ตอบ |
|---|---|---|
| `23505` | ข้อมูลซ้ำ (เช่น รีวิวเกมเดิมซ้ำ) | 409 |
| `23503` | อ้างถึงสิ่งที่ไม่มีอยู่ (เช่น เกมไม่มีจริง) | 404 |

**6. ตอบ error เป็น JSON** รูปแบบเดียวกันทุกที่: `{ "error": "ข้อความ" }`

## รายการ API ทั้งหมด

| Method | Path | Login | ทำอะไร | อ่านต่อ |
|---|---|---|---|---|
| GET | `/api/games` | – | รายการเกม (ค้นหา/กรอง/เรียง/แบ่งหน้า) | [03](03-games.md) |
| GET | `/api/games/filters` | – | ตัวเลือกแนวเกมและปี | [03](03-games.md) |
| GET | `/api/games/:appid` | – | ข้อมูลเกมเดียว | [03](03-games.md) |
| GET | `/api/me` | ✅ | โปรไฟล์ของคนที่ login | [02](02-auth.md) |
| GET | `/api/reviews` | – | รายการรีวิว (กรอง/เรียง) | [05](05-reviews-page.md) |
| GET | `/api/reviews/overview` | – | เดือนที่มีรีวิว, ตัวเลือก dropdown, เกมมาแรง | [05](05-reviews-page.md) |
| GET | `/api/reviews/mine?appid=` | ✅ | รีวิวของฉันในเกมนี้ + ชั่วโมงจาก Steam | [04](04-write-review.md) |
| GET | `/api/reviews/:id` | – | รีวิวเดียว | [06](06-full-review.md) |
| POST | `/api/reviews` | ✅ | เขียนรีวิว | [04](04-write-review.md) |
| PUT | `/api/reviews/:id` | ✅ | แก้รีวิว (ของตัวเอง) | [04](04-write-review.md) |
| DELETE | `/api/reviews/:id` | ✅ | ลบรีวิว (ของตัวเอง) | [04](04-write-review.md) |
| GET | `/api/reviews/:id/comments` | – | คอมเมนต์ของรีวิว | [06](06-full-review.md) |
| POST | `/api/reviews/:id/comments` | ✅ | เขียนคอมเมนต์ | [06](06-full-review.md) |
| DELETE | `/api/comments/:id` | ✅ | ลบคอมเมนต์ (ของตัวเอง) | [06](06-full-review.md) |
| GET | `/api/reviews/:id/likes/mine` | ✅ | เรากด like อะไรไว้บ้าง | [06](06-full-review.md) |
| POST / DELETE | `/api/reviews/:id/likes` | ✅ | like / เลิก like รีวิว | [06](06-full-review.md) |
| POST / DELETE | `/api/comments/:id/likes` | ✅ | like / เลิก like คอมเมนต์ | [06](06-full-review.md) |
| GET | `/api/steam` | ✅ | สถานะการเชื่อม Steam | [07](07-steam-connect.md) |
| POST | `/api/steam/connect` | ✅ | ตรวจผล login Steam แล้วเชื่อม + ดึงเกม | [07](07-steam-connect.md) |
| POST | `/api/steam/sync` | ✅ | ดึงเกมจาก Steam ใหม่ | [07](07-steam-connect.md) |
| DELETE | `/api/steam` | ✅ | เลิกเชื่อม Steam | [07](07-steam-connect.md) |

## สคริปต์ดึงเกมจาก Steam — `scripts/seed-games.js`

```bash
npm run seed:dry   # ลองดึงดูเฉย ๆ ไม่บันทึก
npm run seed       # ดึงแล้วบันทึกลงตาราง games
```

1. วนรายการ `APP_IDS` (305 เกม, ~8 นาที)
2. เรียก `https://store.steampowered.com/api/appdetails?appids=...` ทีละเกม
3. หาปกแนวตั้ง (`library_600x900.jpg`)
4. บันทึกทั้งหมดใน transaction เดียวด้วย `INSERT ... ON CONFLICT (appid) DO UPDATE` (รันซ้ำได้ ไม่ซ้ำซ้อน)
