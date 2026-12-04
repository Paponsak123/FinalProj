# 7. Connect Steam (หน้า Settings)

## ทำอะไรไปแล้ว

- หน้า `/settings` (ต้อง login) มีการ์ด **Connect your Steam account**
- กด **Sign in through Steam** → login ที่ steamcommunity.com → กลับมาที่ `/settings` แล้วเชื่อมให้อัตโนมัติ
- เชื่อมแล้วเห็นชื่อ + avatar Steam, ลิงก์ Steam profile, จำนวนเกม, ชั่วโมงรวม, ชั่วโมงช่วง 2 สัปดาห์
- ปุ่ม **Sync now** (ดึงใหม่) และ **Disconnect** (เลิกเชื่อม)
- ถ้า Steam ไม่ให้ดูรายการเกม (ตั้ง Game details เป็น private) จะบอกวิธีตั้งค่า
- แท็บ Settings ในหน้า Players ลิงก์มาที่ `/settings`

## ไฟล์

| ไฟล์ | หน้าที่ |
|---|---|
| `frontend/app/settings/page.tsx` | หน้า Settings รับค่า `openid.*` จาก URL ส่งต่อให้การ์ด |
| `frontend/components/settings/SteamConnect.tsx` | การ์ด Steam (connect / sync / disconnect) |
| `frontend/lib/steam.ts` | สร้างลิงก์ไปหน้า login ของ Steam, เลือกค่า `openid.*` |
| `frontend/lib/api/steam.ts` | เรียก API ของ backend |
| `backend/routes/steam.js` | route `/api/steam*` |
| `backend/models/Steam.js` | SQL: ผูก steam_id, บันทึก `user_games`, คำนวณป้าย Verified ใหม่ |
| `backend/utils/steam.js` | ตรวจผล login กับ Steam (OpenID) + เรียก Steam Web API |

## ขั้นตอนการทำงาน

```
1. กดปุ่ม → เบราว์เซอร์ไป steamcommunity.com/openid/login
           (return_to = http://localhost:3000/settings)
2. login Steam เสร็จ → Steam พากลับมาที่ /settings?openid.mode=id_res&openid.claimed_id=...&openid.sig=...
3. หน้า Settings ส่งค่า openid.* ทั้งหมด + token → POST /api/steam/connect
4. backend ตรวจ:
   - op_endpoint เป็นของ Steam, return_to เป็นหน้าเว็บเรา (FRONTEND_URL + /settings)
   - Steam เซ็นรับรอง claimed_id, return_to, response_nonce
   - nonce ไม่เก่ากว่า 10 นาที
   - ส่งกลับไปถาม Steam (openid.mode=check_authentication) ต้องได้ is_valid:true  ← ห้ามข้าม
5. ได้ SteamID 17 หลักจาก claimed_id → ดึงเกมจาก IPlayerService/GetOwnedGames
6. ใน transaction เดียว: profiles.steam_id = SteamID, ลบ user_games เดิมแล้วใส่ใหม่,
   steam_synced_at = now(), UPDATE reviews ของผู้ใช้ → trigger ใส่ป้าย Verified + ชั่วโมงจาก Steam
7. หน้าเว็บลบ openid.* ออกจาก URL (รีเฟรชแล้วไม่ส่งซ้ำ)
```

ทำไมต้อง `check_authentication`: ค่าใน URL ใครก็พิมพ์เองได้ ถ้าไม่ถาม Steam ก่อน ใครก็อ้างเป็นเจ้าของ SteamID ของคนอื่นได้

## API

| Method | Path | Login | ทำอะไร |
|---|---|---|---|
| GET | `/api/steam` | ✅ | สถานะ: `{ connected: false }` หรือ steam_id, จำนวนเกม, ชั่วโมง, profile (ชื่อ/avatar จาก Steam) |
| POST | `/api/steam/connect` | ✅ | body `{ params: { "openid.*": ... } }` ตรวจกับ Steam แล้วเชื่อม + ดึงเกม |
| POST | `/api/steam/sync` | ✅ | ดึงเกมและชั่วโมงจาก Steam ใหม่ |
| DELETE | `/api/steam` | ✅ | เลิกเชื่อม ลบ `user_games` และเอาป้าย Verified ออกจากรีวิว |

Error ที่ควรรู้
- `409` — บัญชี Steam นี้เชื่อมกับบัญชี Afterplay อื่นแล้ว (`steam_id` เป็น unique)
- `400` — ผล login ไม่ถูกต้อง / หมดอายุ / ผู้ใช้กด cancel
- `502` — ติดต่อ Steam ไม่ได้

## ตั้งค่า

- `backend/.env` ต้องมี `STEAM_API_KEY` (ขอได้ที่ https://steamcommunity.com/dev/apikey) และ `FRONTEND_URL` ต้องตรงกับที่อยู่ที่เปิดเว็บจริง
  (เปิดเว็บด้วย `127.0.0.1` แต่ตั้ง `localhost` จะเชื่อมไม่ผ่าน เพราะ return_to ไม่ตรง)
- `frontend/next.config.ts` เพิ่ม `**.steamstatic.com` สำหรับ avatar
