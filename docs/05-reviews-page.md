# 5. หน้า Reviews

## ทำอะไรไปแล้ว

หน้า `/reviews` ตาม Figma ("Every player has a story.")

- **แท็บ** Most loved (like เยอะสุดก่อน) / All reviews (ใหม่สุดก่อน)
- **ตัวกรอง** All games / Any star rating / All years — ตัวเลือกดึงจากรีวิวที่มีจริง
- **จัดกลุ่มตามเดือน** เช่น "November 2026 ── 2 reviews"
- เปิดมาแสดง **3 เดือนล่าสุด** แล้วกด **Load September 2026** เพื่อโหลดเพิ่มทีละเดือน
- **การ์ดรีวิว**: ปกเกม, คนเขียน, ชั่วโมงเล่น, วันที่, ชื่อเกม + ปี, ดาว, ข้อความ 2 บรรทัด, จำนวน like / คอมเมนต์, ปุ่ม **Read full review ↗**
- รีวิวที่มีสปอยล์ ซ่อนข้อความไว้ ต้องกดก่อนถึงจะเห็น
- **Sidebar**
  - Jump to a month — รายชื่อเดือนพร้อมจำนวนรีวิว กดแล้วเลื่อนไปที่เดือนนั้น (ถ้ายังไม่โหลด จะโหลดให้ถึงก่อน)
  - การ์ด "Great reviews don’t all agree."
  - Games getting people talking — 3 เกมที่มีคนรีวิวเยอะสุดใน 30 วันล่าสุด
- ปุ่ม **Write a review** เปิด popup เขียนรีวิว
- ไม่มีรีวิว / ไม่ตรงตัวกรอง → ขึ้นข้อความว่าง พร้อมลิงก์เขียนรีวิว / ล้างตัวกรอง
- รองรับจอมือถือ

## ไฟล์ที่เกี่ยวข้อง

| ฝั่ง | ไฟล์ | หน้าที่ |
|---|---|---|
| backend | `routes/reviews.js` | `GET /api/reviews`, `GET /api/reviews/overview` |
| backend | `models/Review.js` | `findAll`, `countByMonth`, `getFilterOptions`, `findTrendingGames` |
| backend | `utils/validation.js` → `parseReviewQuery` | ตรวจตัวกรอง |
| frontend | `app/reviews/page.tsx` | หน้า Reviews (Server Component) |
| frontend | `lib/reviews-query.ts` | อ่าน/สร้าง URL ของหน้า Reviews, แปลงชื่อเดือน |
| frontend | `components/review/ReviewToolbar.tsx` | แท็บ + ปุ่ม Write a review + dropdown 3 ตัว |
| frontend | `components/review/ReviewCard.tsx` | การ์ดรีวิว |
| frontend | `components/review/ReviewSidebar.tsx` | sidebar ขวา |

## API

| Method | Path | ส่งกลับ |
|---|---|---|
| GET | `/api/reviews?appid&rating&year&since&sort` | `{ reviews: [...] }` (สูงสุด 200) |
| GET | `/api/reviews/overview?appid&rating&year` | `{ months, games, years, trending }` |

ตัวอย่าง `overview`

```json
{
  "months":   [{ "month": "2026-12", "count": 1 }, { "month": "2026-11", "count": 2 }],
  "games":    [{ "appid": 1245620, "name": "ELDEN RING", "count": 1 }],
  "years":    [2026],
  "trending": [{ "appid": 1245620, "name": "ELDEN RING", "cover_url": "...", "review_count": 1 }]
}
```

## ทำงานยังไง

### 1. URL

```
/reviews?game=1245620&rating=5&year=2026&sort=newest&months=4
```

| ค่า | ความหมาย | ไม่ใส่ = |
|---|---|---|
| `game` | กรองเกม (appid) | ทุกเกม |
| `rating` | กรองดาว 1–5 | ทุกดาว |
| `year` | กรองปีที่เขียนรีวิว | ทุกปี |
| `sort` | `newest` = แท็บ All reviews | `loved` (Most loved) |
| `months` | แสดงกี่เดือน | 3 |
| `write` | เปิด popup เขียนรีวิว (`new` หรือ appid) | ไม่เปิด |
| `review` | เปิด popup รีวิวเต็ม (id) | ไม่เปิด |

ลิงก์ **View reviews** ใน popup Game detail พามาที่ `/reviews?game=appid`

### 2. หน้าโหลดข้อมูล 2 จังหวะ

```
1) GET /api/reviews/overview?...    → รู้ว่ามีรีวิวเดือนไหนบ้าง (เรียงใหม่ → เก่า)
      shownMonths = 3 เดือนแรก (หรือตาม ?months=)
      since = เดือนสุดท้ายที่จะแสดง เช่น "2026-10"

2) GET /api/reviews?...&since=2026-10&sort=loved
      → รีวิวตั้งแต่ 1 ต.ค. 2026 เป็นต้นมา

3) จัดรีวิวเข้ากลุ่มตามเดือน (created_at 7 ตัวแรก เช่น "2026-11")
4) มีเดือนถัดไปที่ยังไม่โหลด → แสดงปุ่ม "Load <เดือนนั้น>" ลิงก์ไป ?months=4
```

### 3. SQL ที่สำคัญ

**รายการรีวิว** — จัดเดือนก่อน แล้วค่อยเรียงในเดือน

```sql
SELECT ... FROM reviews r JOIN profiles p ... JOIN games g ...
WHERE r.appid = $1 AND r.rating = $2
  AND EXTRACT(YEAR FROM r.created_at) = $3
  AND r.created_at >= $4::date                      -- since
ORDER BY date_trunc('month', r.created_at) DESC,
         like_count DESC, r.created_at DESC         -- Most loved
LIMIT 200
```

การเรียงเลือกจากรายการ `SORTS` (`loved` / `newest`) เท่านั้น ไม่เอาค่าจาก URL ไปต่อ SQL ตรง ๆ

**นับรีวิวต่อเดือน**

```sql
SELECT to_char(date_trunc('month', created_at), 'YYYY-MM') AS month, COUNT(*)
FROM reviews WHERE ... GROUP BY 1 ORDER BY 1 DESC
```

**เกมที่คนพูดถึง** — นับรีวิวใน 30 วันล่าสุด

```sql
... WHERE r.created_at >= now() - interval '30 days'
GROUP BY g.appid ... ORDER BY review_count DESC LIMIT 3
```

### 4. ตัวกรอง (dropdown)

- เป็น Client Component (`ReviewToolbar`) เลือกแล้ว `router.push` ไป URL ใหม่ และ reset เป็น 3 เดือน
- เกมที่เลือกจาก Game detail แต่ยังไม่มีรีวิว → `page.tsx` ใส่ชื่อเกมนั้นเพิ่มใน dropdown ให้ (จะได้ไม่ขึ้นช่องว่าง)

## ทดสอบแล้ว

ใส่รีวิวทดสอบชั่วคราว 6 อัน ย้อนหลัง 5 เดือน แล้วลบทิ้งหลังเทส

- แสดง 3 เดือน + ปุ่ม Load September ถูกต้อง, โหลดครบ 5 เดือนแล้วปุ่มหาย
- กรอง 5 ดาวเหลือ 2 เดือนที่มีรีวิว 5 ดาว
- แท็บ All reviews ทำงาน, กรองตามเกมได้, เกมที่ไม่มีรีวิวขึ้นข้อความว่าง
- ลิงก์ Jump to a month และ Games getting people talking ถูกต้อง
- เปิด/ปิด popup เขียนรีวิวจากหน้านี้ได้, จอมือถือแสดงผลดี

## หมายเหตุ

- **Most loved** จะเรียงต่างจาก All reviews เมื่อมีคนกด like แล้ว (ดู [06-full-review.md](06-full-review.md))
- ใน Figma เขียน "128 popular reviews" แต่เราแสดงจำนวนรีวิวจริงของเดือนนั้น
