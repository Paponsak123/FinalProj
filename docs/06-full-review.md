# 6. popup รีวิวเต็ม + like + คอมเมนต์

## ทำอะไรไปแล้ว

popup "Full review" ตาม Figma เปิดจากปุ่ม **Read full review ↗** บนการ์ดในหน้า Reviews (`/reviews?review=id`)

- หัว popup: ปกเกม, ป้าย "FULL REVIEW", ชื่อเกม, ดาว, ปี
- คนเขียน + ชั่วโมงเล่น + วันที่ และปุ่ม **Edit** (เฉพาะรีวิวของตัวเอง)
- เนื้อรีวิวเต็ม แบ่งย่อหน้าตามที่พิมพ์ (มีสปอยล์ = ต้องกดก่อนถึงจะอ่านได้)
- **♥ like รีวิว** — กดแล้วเปลี่ยนบนจอทันที ถ้าส่งไม่สำเร็จจะย้อนกลับเอง
- **คอมเมนต์**: อ่าน, เขียน (สูงสุด 1,000 ตัวอักษร), like คอมเมนต์, Reply, ลบคอมเมนต์ของตัวเอง
- ปิด popup แล้วตัวเลข like / คอมเมนต์บนการ์ดอัปเดต

## ไฟล์ที่เกี่ยวข้อง

| ฝั่ง | ไฟล์ | หน้าที่ |
|---|---|---|
| backend | `routes/comments.js` | route ของคอมเมนต์และ like |
| backend | `models/Comment.js` | SQL คอมเมนต์ (`findByReview`, `create`, `remove`) |
| backend | `models/Like.js` | SQL like ของทั้งรีวิวและคอมเมนต์ (`like`, `unlike`, `findMineForReview`) |
| frontend | `components/review/FullReviewModal.tsx` | popup |
| frontend | `app/reviews/page.tsx` | อ่าน `?review=` แล้วดึงรีวิวมาเปิด popup |
| frontend | `lib/api/reviews.ts` | `getReview`, `getComments`, `getMyLikes`, `createComment`, `deleteComment`, `setLike` |
| frontend | `lib/supabase/token.ts` | `getToken()` ใช้ร่วมกับ popup เขียนรีวิว |

## API

| Method | Path | Login | ส่งกลับ |
|---|---|---|---|
| GET | `/api/reviews/:id` | – | รีวิว |
| GET | `/api/reviews/:id/comments` | – | `{ comments: [...] }` เก่าสุดก่อน |
| POST | `/api/reviews/:id/comments` | ✅ | คอมเมนต์ที่สร้าง (201) |
| DELETE | `/api/comments/:id` | ✅ | 204 (เฉพาะของตัวเอง ไม่ใช่ = 404) |
| GET | `/api/reviews/:id/likes/mine` | ✅ | `{ review: true/false, comments: [id ที่เรา like] }` |
| POST | `/api/reviews/:id/likes` | ✅ | `{ liked: true, like_count }` |
| DELETE | `/api/reviews/:id/likes` | ✅ | `{ liked: false, like_count }` |
| POST / DELETE | `/api/comments/:id/likes` | ✅ | เหมือนข้างบน แต่เป็นของคอมเมนต์ |

## ทำงานยังไง

### 1. เปิด popup

```
กด Read full review → /reviews?review=8
  page.tsx (server):  GET /api/reviews/8   → ได้รีวิว → แสดง <FullReviewModal review={...}>
  popup (เบราว์เซอร์):
      GET /api/reviews/8/comments          → รายการคอมเมนต์ (ระหว่างรอขึ้น "Loading comments…")
      GET /api/me                          → เราคือใคร (ใช้โชว์ปุ่ม Edit / Delete)
      GET /api/reviews/8/likes/mine        → เรา like รีวิวนี้ / คอมเมนต์ไหนไว้ (หัวใจเป็นสีเขียว)
```

### 2. กด like (แบบ optimistic)

```
1) เปลี่ยนบนจอทันที: หัวใจเต็ม + ตัวเลข +1   ← ผู้ใช้ไม่ต้องรอ
2) ส่ง POST /api/reviews/8/likes (หรือ DELETE ถ้าเลิก like)
3) backend ตอบ { liked, like_count } → ใช้ตัวเลขจริงจาก database
4) ถ้า error → ย้อนกลับเป็นค่าเดิม แล้วแสดงข้อความ error
```

SQL ฝั่ง backend

```sql
-- like  (กดซ้ำก็ไม่ error เพราะตาราง likes มี primary key (user_id, review_id))
INSERT INTO review_likes (user_id, review_id) VALUES ($1, $2) ON CONFLICT DO NOTHING

-- เลิก like
DELETE FROM review_likes WHERE user_id = $1 AND review_id = $2

-- นับใหม่ส่งกลับ
SELECT COUNT(*) FROM review_likes WHERE review_id = $1
```

like ของรีวิวกับคอมเมนต์ใช้โค้ดชุดเดียวกัน (`models/Like.js`) ต่างกันแค่ชื่อตาราง
ชื่อตารางเลือกจากรายการ `TARGETS` ในไฟล์เท่านั้น ไม่ได้รับจากผู้ใช้

### 3. เขียนคอมเมนต์

```
พิมพ์ → กด Post (หรือ Enter)
  → POST /api/reviews/8/comments   body: { body: "..." }
  → backend: ตัดช่องว่าง, ต้องยาว 1–1,000 ตัว (ไม่งั้น 400), user_id จาก token
             รีวิวไม่มีจริง → 404
  → ได้คอมเมนต์กลับมา → ต่อท้ายรายการบนจอ + ล้างช่องพิมพ์
```

### 4. Reply

ตาราง `comments` ใน database **ไม่มีคอลัมน์ parent** (คอมเมนต์ซ้อนไม่ได้)
จึงให้ปุ่ม Reply ใส่ `@ชื่อคน ` ลงในช่องพิมพ์ แล้ว focus ช่องพิมพ์ให้ (ใน Figma เป็นคอมเมนต์ย่อยเยื้องเข้าไป แต่เรายึดโครงสร้าง database จริง)

### 5. ลบคอมเมนต์

ปุ่ม Delete ขึ้นเฉพาะคอมเมนต์ที่ `user_id` ตรงกับเรา → ถามยืนยัน → `DELETE /api/comments/:id`

```sql
DELETE FROM comments WHERE id = $1 AND user_id = $2   -- ของคนอื่น = ลบไม่ได้ → 404
```

like ของคอมเมนต์นั้นถูกลบตามอัตโนมัติ (`ON DELETE CASCADE`)

### 6. ปุ่ม Edit

ขึ้นเฉพาะรีวิวของตัวเอง → ลิงก์ไป `/reviews?write=<appid>` → เปิด popup แก้รีวิว ดู [04-write-review.md](04-write-review.md)

### 7. ปิด popup

`router.push(URL เดิมที่ไม่มี ?review=)` + `router.refresh()` → หน้า Reviews ดึงข้อมูลใหม่ ตัวเลขบนการ์ดจึงตรงกับที่เพิ่งกด

## ทดสอบแล้ว

ใช้รีวิวทดสอบชั่วคราว 1 อัน แล้วลบทิ้งหลังเทส (like และคอมเมนต์หายตามด้วย)

- like รีวิว → หัวใจเขียว 1, เขียนคอมเมนต์ → ขึ้นทันที "Comments (1)"
- like คอมเมนต์ → "Like · 1", กด Reply → ช่องพิมพ์ได้ `@test1 ` และ focus
- รีโหลดหน้า → like ของรีวิวและคอมเมนต์ยังอยู่
- ลบคอมเมนต์ได้, ปิด popup แล้วการ์ดขึ้น 1 like 0 comment
- คนอื่นลบคอมเมนต์ของเราไม่ได้ (model คืน `false`) เจ้าของลบได้
- ไม่ login → 401, id ไม่ใช่ตัวเลข → 400
