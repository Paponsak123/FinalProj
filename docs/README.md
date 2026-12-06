# Afterplay — เอกสารฟีเจอร์

เว็บรีวิวเกม Steam: ดูเกม, เขียนรีวิว, อ่านรีวิวของคนอื่น, กด like และคอมเมนต์

เอกสารแต่ละฟีเจอร์ (ทำอะไรไปแล้ว + ทำงานยังไง)

| # | ไฟล์ | เรื่อง |
|---|---|---|
| 1 | [01-backend.md](01-backend.md) | โครงสร้าง backend (Express + PostgreSQL), การต่อ database, กติกาที่ใช้ทุก route |
| 2 | [02-auth.md](02-auth.md) | สมัคร / login / ลืมรหัสผ่าน, ด่านกันหน้าที่ต้อง login, การเช็ก login ฝั่ง backend |
| 3 | [03-games.md](03-games.md) | หน้า Games (ค้นหา กรอง เรียง แบ่งหน้า) และ popup Game detail |
| 4 | [04-write-review.md](04-write-review.md) | popup เขียน / แก้ / ลบรีวิว (CRUD รีวิว) |
| 5 | [05-reviews-page.md](05-reviews-page.md) | หน้า Reviews (แท็บ, ตัวกรอง, จัดกลุ่มตามเดือน) |
| 6 | [06-full-review.md](06-full-review.md) | popup รีวิวเต็ม + like + คอมเมนต์ |
| 7 | [07-steam-connect.md](07-steam-connect.md) | หน้า Settings: เชื่อม Steam, sync, เลิกเชื่อม |

---

## ภาพรวมระบบ

```
เบราว์เซอร์
   │
   ▼
frontend  (Next.js 16, port 3000)          ← หน้าเว็บ, ส่ง request ไป backend
   │  fetch("http://localhost:4000/api/...")
   │  + header Authorization: Bearer <token>  (เฉพาะ route ที่ต้อง login)
   ▼
backend   (Express 5, port 4000)           ← REST API
   │  routes  →  models  →  SQL ($1, $2 ...)
   ▼
PostgreSQL บน Supabase                      ← เก็บข้อมูลทั้งหมด
```

- **frontend** แสดงหน้าเว็บ ไม่ต่อ database ตรง ยกเว้นเรื่อง login (ใช้ Supabase Auth)
- **backend** เป็น REST API ทุกอย่างผ่าน route → model → SQL
- **Supabase** ใช้ 2 อย่าง: PostgreSQL (database) และ Auth (ระบบ login)

### ลำดับการทำงานของ 1 request (ตัวอย่าง: เปิดหน้า Games)

1. ผู้ใช้เปิด `/games?genre=RPG&sort=rating`
2. `app/games/page.tsx` (Server Component) อ่านค่าจาก URL แล้วเรียก `getGames()`
3. `lib/api/games.ts` ยิง `GET http://localhost:4000/api/games?genre=RPG&sort=rating`
4. `backend/routes/games.js` ตรวจค่าที่ส่งมาด้วย `utils/validation.js`
5. เรียก `models/Game.js` → `findAll()` ซึ่งรัน SQL กับ PostgreSQL
6. ส่ง JSON กลับ → หน้าเว็บวาดการ์ดเกม

### State อยู่ใน URL

ตัวกรอง, หน้า, popup ที่เปิดอยู่ เก็บใน URL ทั้งหมด เช่น `/games?genre=RPG&page=2&game=1245620`
ข้อดี: กด refresh / back / แชร์ลิงก์ แล้วได้หน้าเดิม และหน้าเว็บส่วนใหญ่เป็น Server Component ได้

---

## วิธีรัน

```bash
# backend (terminal ที่ 1)
cd backend
npm install
npm run dev        # nodemon รันที่ http://localhost:4000

# frontend (terminal ที่ 2)
cd frontend
npm install
npm run dev        # http://localhost:3000
```

ไฟล์ตั้งค่า (ไม่อยู่ใน git ดูตัวอย่างใน `.env.example`)

| ไฟล์ | ค่าที่ต้องมี |
|---|---|
| `backend/.env` | `DATABASE_URL`, `PORT`, `FRONTEND_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` |
| `frontend/.env.local` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_API_URL` (ไม่ใส่ = localhost:4000) |

> ห้าม commit ไฟล์ `.env` / `.env.local` และห้ามใส่ key ลับ (Steam key, service role key) ในตัวแปรที่ขึ้นต้นด้วย `NEXT_PUBLIC_` เพราะจะหลุดไปถึงเบราว์เซอร์

---

## สถานะงาน

| ส่วน | สถานะ |
|---|---|
| Backend + database | ✅ เสร็จ |
| สมัคร / login / ลืมรหัสผ่าน | ✅ เสร็จ |
| หน้า Games + popup Game detail | ✅ เสร็จ (ข้อมูลจริง 285 เกม) |
| เขียน / แก้ / ลบรีวิว | ✅ เสร็จ |
| หน้า Reviews | ✅ เสร็จ |
| popup รีวิวเต็ม + like + คอมเมนต์ | ✅ เสร็จ |
| เชื่อม Steam (ดึงชั่วโมงเล่นจริง) | ⏳ วางแผนแล้ว ยังไม่ได้ทำ — ตอนนี้ตาราง `user_games` ยังว่าง ชั่วโมงเล่นจึงขึ้น "—" |
| หน้า Profile / Players, Top 5 favorites | ⏳ ยังเป็นข้อมูลตัวอย่าง (mock) |
| หน้าแรก Discover | ⏳ ยังเป็นข้อมูลตัวอย่าง (mock) |
