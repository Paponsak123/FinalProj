# 2. Auth — สมัคร / login / ลืมรหัสผ่าน

## ทำอะไรไปแล้ว

- สมัครสมาชิกด้วยอีเมล + รหัสผ่าน + username แล้วยืนยันด้วย **รหัส 6 หลัก (OTP)** ที่ส่งไปทางอีเมล
- Login ด้วยอีเมล + รหัสผ่าน
- ลืมรหัสผ่าน: ขอรหัสทางอีเมล → ใส่รหัส → ตั้งรหัสผ่านใหม่
- **ด่านกันหน้า (login wall)**: หน้าที่ต้อง login ถ้ายังไม่ login จะถูกพาไปหน้า Sign in แล้วกลับมาหน้าเดิมหลัง login
- Backend เช็ก token ก่อนให้ทำสิ่งที่ต้อง login (เขียนรีวิว, like, คอมเมนต์)
- Navbar: login แล้วเมนู **Players** เปลี่ยนเป็นชื่อของคนที่ login (สีเขียว ตัวหนา)
- การ์ดรูปด้านซ้ายของหน้า Sign in / Sign up / ลืมรหัสผ่าน: ใช้ปกเกมยอดนิยมจริง สลับปกทุก 5 วินาที

ระบบ login ใช้ **Supabase Auth** (ไม่ได้เก็บรหัสผ่านเอง)

## ไฟล์ที่เกี่ยวข้อง

| ไฟล์ | หน้าที่ |
|---|---|
| `frontend/app/signup/page.tsx` | หน้าสมัคร |
| `frontend/components/auth/VerifySignupCode.tsx` | ช่องใส่รหัส 6 หลักหลังสมัคร + ปุ่มส่งรหัสใหม่ |
| `frontend/app/signin/page.tsx` | หน้า login |
| `frontend/app/forgot-password/page.tsx` | ลืมรหัสผ่าน (2 ขั้น: อีเมล → รหัส + รหัสผ่านใหม่) |
| `frontend/components/auth/AuthHero.tsx` | การ์ดรูปด้านซ้ายของหน้า Sign in / Sign up / ลืมรหัสผ่าน (สลับปกเกม) |
| `frontend/lib/auth.ts` | `getCurrentUser()` คืนคนที่ login อยู่ (ฝั่ง server) |
| `frontend/app/layout.tsx` | เรียก `getCurrentUser()` แล้วส่งชื่อเข้า Navbar |
| `frontend/components/layout/Navbar.tsx` | Navbar (แสดงชื่อคนที่ login แทน Players) |
| `frontend/app/auth/callback/route.ts` | รับลิงก์ที่กดจากอีเมล แล้วแลกเป็น session |
| `frontend/proxy.ts` | ด่านกันหน้า ทำงานก่อนทุกหน้า |
| `frontend/lib/safe-next.ts` | กันลิงก์ `?next=` ปลอมที่พาไปเว็บอื่น |
| `frontend/lib/supabase/client.ts`, `server.ts` | สร้างตัวต่อ Supabase ฝั่งเบราว์เซอร์ / ฝั่ง server |
| `frontend/lib/supabase/token.ts` | `getToken()` เอา token ไปส่งให้ backend |
| `backend/middleware/auth.js` | `requireLogin` เช็ก token ฝั่ง backend |
| `backend/supabase/schema.sql` | trigger `handle_new_user` สร้าง profile ตอนสมัคร |

## ทำงานยังไง

### สมัครสมาชิก

```
กรอก email + password + username
   │ 1) เช็กว่า username ซ้ำไหม (อ่านตาราง profiles)
   │ 2) supabase.auth.signUp({ email, password, options: { data: { username } } })
   ▼
Supabase ส่งรหัส 6 หลักไปที่อีเมล  +  trigger handle_new_user สร้างแถวใน profiles
   │   (username เก็บตัวเล็ก ใช้ใน URL / display_name เก็บตามที่พิมพ์)
   ▼
ใส่รหัส → supabase.auth.verifyOtp({ type: "signup" }) → login แล้ว พาไปหน้าแรก
```

username ต้องเป็น `a-z 0-9 _` ยาว 3–20 ตัว (บังคับใน database ด้วย `check`)

### Login

`supabase.auth.signInWithPassword({ email, password })` สำเร็จแล้ว Supabase เก็บ session ไว้ใน **cookie**
จากนั้นไปหน้าที่ระบุใน `?next=` (ผ่าน `safeNext()` ก่อน)

### ลืมรหัสผ่าน

1. `resetPasswordForEmail(email)` — Supabase ส่งรหัสไปทางอีเมล
2. `verifyOtp({ type: "recovery" })` — ยืนยันรหัส (ได้ session)
3. `updateUser({ password })` — ตั้งรหัสผ่านใหม่

### ด่านกันหน้า — `proxy.ts`

ทำงาน **ก่อนทุกหน้า**

1. refresh session ใน cookie ถ้า token ใกล้หมดอายุ
2. เช็ก login ด้วย `supabase.auth.getClaims()` (ตรวจลายเซ็นของ token จริง)
3. ยังไม่ login + หน้าไม่อยู่ในรายการสาธารณะ → พาไป `/signin?next=<หน้าเดิม>`
4. login แล้วแต่เข้า `/signin` หรือ `/signup` → พากลับหน้าแรก

หน้าที่เข้าได้โดยไม่ login: `/`, `/signin`, `/signup`, `/forgot-password`, `/auth/callback`, `/about`, `/guidelines`, `/privacy`, `/terms`

### Backend รู้ได้ยังไงว่าใคร login — `middleware/auth.js`

```
frontend:  getToken()  →  fetch(API, { headers: { Authorization: "Bearer <token>" } })
backend:   requireLogin
             1) อ่าน token จาก header (ไม่มี → 401 "กรุณา login ก่อน")
             2) ถาม Supabase:  GET {SUPABASE_URL}/auth/v1/user  พร้อม token
             3) Supabase ตอบว่าไม่ผ่าน → 401 "session หมดอายุ กรุณา login ใหม่"
             4) ผ่าน → req.user = { id }  แล้วไปต่อที่ route
```

ใช้แบบนี้ใน route

```js
router.post("/api/reviews", requireLogin, async (req, res) => {
  // req.user.id = คนที่ login อยู่ (ใช้ค่านี้เสมอ ไม่เชื่อ user_id จาก body)
});
```

`GET /api/me` คืนโปรไฟล์ของคนที่ login (ใช้แสดง "Reviewing as ..." และเช็กว่ารีวิว/คอมเมนต์ไหนเป็นของเรา)

### Navbar แสดงชื่อคนที่ login

```
app/layout.tsx  (Server Component ทำงานทุกหน้า)
   │ getCurrentUser()  →  getClaims() + อ่านตาราง profiles
   ▼
<Navbar userName={display_name ?? username} />    (ยังไม่ login = null)
   ▼
Navbar: เมนูสุดท้าย (ลิงก์ /players)
   - login แล้ว  → แสดงชื่อ, สีเขียว (text-accent), ตัวหนา (font-bold), ขนาด 13px เท่าเมนูอื่น
   - ยังไม่ login → แสดงคำว่า "Players" เหมือนเมนูอื่น
```

ชื่อยาวเกิน 160px จะถูกตัดเป็น "…"

### การ์ดรูปด้านซ้ายหน้า Sign in — `AuthHero.tsx`

1. ตอนเปิดหน้า ดึงเกมยอดนิยมจาก backend `GET /api/games?sort=popular` แล้วเลือก 6 เกมแรกที่มีปก
2. `setInterval` เลื่อนไปเกมถัดไปทุก 5 วินาที (เกมสุดท้ายแล้ววนกลับเกมแรก)
3. ปกทุกใบวางซ้อนกัน ใบที่เลือก `opacity-100` ใบอื่น `opacity-0` + `transition-opacity duration-1000` จึงค่อยๆ จางเปลี่ยนกัน
4. ส่วน "In the spotlight" ด้านล่าง (ชื่อ, ปี, แนว, จำนวนรีวิว, ★) เปลี่ยนตามปกที่แสดงอยู่
5. ปกใช้ไฟล์ `_2x` ของ Steam ผ่าน `lib/cover.ts` และ `<Image unoptimized>` ให้ภาพคม (ไฟล์ปกปกติได้แค่ 300×450)

backend ไม่ทำงาน → ใช้รูปเดิม `public/images/auth-hero.jpg` และซ่อนส่วน "In the spotlight"

## เรื่องความปลอดภัย

- ฝั่ง server เช็กสิทธิ์ด้วย `getClaims()` ไม่ใช้ `getSession()` (เพราะ getSession ไม่ได้ตรวจลายเซ็น)
- `?next=` รับเฉพาะ path ในเว็บเรา (`/...`) กันลิงก์หลอกที่พาไปเว็บอื่นหลัง login
- frontend ใช้แค่ publishable key ส่วน key ลับไม่ขึ้นต้นด้วย `NEXT_PUBLIC_`
