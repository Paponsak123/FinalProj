# 4. เขียน / แก้ / ลบรีวิว (popup Write a review)

## ทำอะไรไปแล้ว

**CRUD รีวิวครบ** ทั้งฝั่ง backend (REST API) และหน้าเว็บ (popup ตาม Figma)

| | ทำอะไร | API |
|---|---|---|
| **C**reate | เขียนรีวิวใหม่ | `POST /api/reviews` |
| **R**ead | ดูรีวิว (รายการ / เดียว / ของฉัน) | `GET /api/reviews`, `/api/reviews/:id`, `/api/reviews/mine` |
| **U**pdate | แก้รีวิวของตัวเอง | `PUT /api/reviews/:id` |
| **D**elete | ลบรีวิวของตัวเอง | `DELETE /api/reviews/:id` |

popup มี
- ค้นหาเกม (พิมพ์แล้วขึ้นรายชื่อ 5 เกม) + การ์ดเกมที่เลือก "✓ Selected"
- ให้ดาว 1–5 พร้อมคำอธิบาย (เช่น 4 = "Really, really good")
- **ชั่วโมงเล่น: อ่านอย่างเดียว ดึงจาก Steam** (ไม่ให้กรอกเอง)
- กล่องข้อความ สูงสุด 5,000 ตัวอักษร + ตัวนับ
- ติ๊ก "This review contains spoilers"
- "Reviewing as <ชื่อคุณ>"
- **ถ้าเคยรีวิวเกมนี้แล้ว** → ดึงรีวิวเดิมมาใส่ หัวข้อเป็น "Edit your review" ปุ่มเป็น "Save changes" และมีปุ่ม Delete

## เปิด popup ได้จากไหน

| จาก | URL |
|---|---|
| ปุ่ม **+** บนการ์ดเกม (หน้า Games) | `/games?write=1245620` |
| ปุ่ม **Add to my games** ใน popup Game detail | `/games?write=1245620` |
| ปุ่ม **Write a review** หน้า Reviews | `/reviews?write=new` (ให้ค้นหาเกมเอง) หรือ `?write=appid` |
| ปุ่ม **Edit** ในรีวิวเต็มของตัวเอง | `/reviews?write=appid` |

## ไฟล์ที่เกี่ยวข้อง

| ฝั่ง | ไฟล์ | หน้าที่ |
|---|---|---|
| backend | `routes/reviews.js` | route ของรีวิว |
| backend | `models/Review.js` | SQL ของรีวิว (`create`, `update`, `remove`, `findMine`, `findSteamHours`) |
| backend | `utils/validation.js` → `parseReviewBody` | ตรวจข้อมูลรีวิว |
| frontend | `components/review/WriteReviewModal.tsx` | popup |
| frontend | `components/review/StarRatingInput.tsx` | ดาว 1–5 (ชี้เมาส์แล้วสว่างตาม) |
| frontend | `lib/api/reviews.ts` | `getMe`, `getMyReview`, `createReview`, `updateReview`, `deleteReview` |
| frontend | `lib/api/client.ts` | `apiGet`, `apiSend`, `ApiError` |
| frontend | `types/review.ts` | `Review`, `ReviewInput`, `Me` |

## ทำงานยังไง

### 1. เปิด popup

```
URL มี ?write=1245620
  → page.tsx ดึงข้อมูลเกม (GET /api/games/1245620) แล้วแสดง <WriteReviewModal>
  → popup เรียก (พร้อม token):
       GET /api/me                          → แสดง "Reviewing as test1"
       GET /api/reviews/mine?appid=1245620  → { review, steam_hours }
            review = null    → โหมดเขียนใหม่
            review = {...}   → โหมดแก้ไข (ใส่ดาว / ข้อความ / สปอยล์เดิมให้)
            steam_hours      → แสดงในช่อง Hours played ("—" ถ้าไม่เคยเล่น)
```

### 2. กดบันทึก

```
ยังไม่เคยรีวิว → POST /api/reviews       body: { appid, rating, body, is_spoiler }
เคยรีวิวแล้ว   → PUT  /api/reviews/:id   body: { appid, rating, body, is_spoiler }

สำเร็จ → ปิด popup (router.push) + router.refresh() ให้ ★ บนการ์ดเกมอัปเดต
ไม่สำเร็จ → แสดงข้อความ error จาก backend ใต้ฟอร์ม
```

### 3. Backend ตรวจข้อมูล (`parseReviewBody`)

| ข้อมูล | กติกา | ผิดแล้วได้ |
|---|---|---|
| `appid` | ต้องมี (ตอนเขียนใหม่) | 400 "กรุณาเลือกเกม" |
| `rating` | เลขเต็ม 1–5 | 400 "กรุณาให้ดาว 1–5 ดวง" |
| `body` | ตัดช่องว่างหัวท้ายแล้วยาว 1–5,000 | 400 |
| `is_spoiler` | ต้องเป็น `true` จริง ๆ ถึงนับ | – |
| `hours_played` | **ไม่รับจากฟอร์ม** (ส่งมาก็ไม่ใช้) | – |
| `user_id` | **ไม่รับจาก body** ใช้ `req.user.id` จาก token | – |

### 4. SQL

```sql
-- เขียนใหม่
INSERT INTO reviews (user_id, appid, rating, body, is_spoiler) VALUES ($1, $2, $3, $4, $5)

-- แก้: เฉพาะของตัวเอง และล้างชั่วโมงให้ trigger ใส่ค่าล่าสุดจาก Steam
UPDATE reviews SET rating = $3, body = $4, is_spoiler = $5, hours_played = NULL
WHERE id = $1 AND user_id = $2

-- ลบ: เฉพาะของตัวเอง (like และคอมเมนต์ของรีวิวนี้ถูกลบตามด้วย ON DELETE CASCADE)
DELETE FROM reviews WHERE id = $1 AND user_id = $2
```

ผลลัพธ์ที่อาจได้

| กรณี | ตอบ |
|---|---|
| ไม่ได้ login / token หมดอายุ | 401 |
| รีวิวเกมเดิมซ้ำ (ตาราง `reviews` มี `unique (user_id, appid)`) | 409 |
| เกมไม่มีจริง | 404 |
| แก้/ลบรีวิวที่ไม่ใช่ของตัวเอง | 404 |
| ลบสำเร็จ | 204 (ไม่มี body) |

### 5. ชั่วโมงเล่นมาจาก Steam เท่านั้น

ตัดสินใจไม่ให้ผู้ใช้กรอกชั่วโมงเอง เพราะกรอกมั่วได้
trigger `set_review_verification` ทำงานก่อนบันทึกรีวิวทุกครั้ง

```
หาเกมนี้ใน user_games ของคนเขียน
  เจอ และเคยเล่น (playtime_minutes > 0)  → hours_played = นาที / 60  และ is_verified = true
  ไม่เจอ                                 → is_verified = false
                                           (hours_played เป็น NULL เพราะ backend ไม่ใส่ค่าให้ / ตอนแก้ล้างเป็น NULL ก่อน)
```

ตอนนี้ยังไม่มีฟีเจอร์เชื่อม Steam (`user_games` ว่าง) ทุกรีวิวจึงยังไม่มีชั่วโมงเล่น

## ทดสอบแล้ว

- ไม่ login → 401, ดาวเป็น 6 / ข้อความว่าง → 400, เกมไม่มีจริง → 404, รีวิวซ้ำ → 409
- แอบส่ง `user_id` ของคนอื่นมา → ไม่มีผล
- user B แก้หรือลบรีวิวของ user A ไม่ได้
- ในเบราว์เซอร์: เขียน → ★ บนการ์ดอัปเดต, เปิดใหม่ได้โหมดแก้ไข, แก้แล้วบันทึกได้, ลบได้, ค้นหาเกมใน popup ได้
