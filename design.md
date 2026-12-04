# Afterplay — Design Doc

เว็บรีวิวเกม Steam: ผู้ใช้เขียนรีวิว เก็บเกมโปรด และดึงประวัติการเล่นจาก Steam มาแสดงในโปรไฟล์

| | |
|---|---|
| ดีไซน์ | [Figma: web_reviewgame](https://www.figma.com/design/GOrAxb0ve0yn2HkUraQkgV/web_reviewgame?node-id=0-1) |
| Stack | Next.js (App Router) + Tailwind CSS + Supabase (Postgres, Auth, Storage, Realtime) + Steam Web API |
| Deploy | Vercel |
| ทีม | 2 คน |
| ระยะเวลา | 7 วัน (เริ่ม อ. 1 ธ.ค. 2026) |

---

## 1. ขอบเขตงาน

### ✅ MVP (ต้องเสร็จภายในวันที่ 4)
- Navbar, Footer, หน้า Discover
- Sign in / Sign up / ลืมรหัสผ่าน
- หน้า Games: ค้นหา, กรองแนวเกมและปี, เรียงลำดับ, แบ่งหน้า, popup Game detail
- เขียนรีวิว (แก้ไข / ลบรีวิวของตัวเองได้), หน้า Reviews, popup Full review, like รีวิว, คอมเมนต์ (ชั้นเดียว) + like คอมเมนต์
- หน้า Profile: สถิติ, Top 5 favorites, popup Add favorite, รีวิวล่าสุด, ปุ่ม Share profile (คัดลอกลิงก์)
- Navbar: ปุ่ม Sign in ตอนยังไม่ login / avatar + เมนู (Profile, Settings, Sign out) ตอน login แล้ว
- หน้า static สั้นๆ ของ footer: About, Community guidelines, Privacy, Terms

### ⭐ Stretch (ทำตามลำดับ ถ้า MVP เสร็จตามกำหนด)
1. เชื่อม Steam + ป้าย ✓ Verified playtime + ส่วน Recently played + ลิงก์ Steam profile
2. กราฟการกระจายคะแนนในหน้าเกม
3. Real-time: like และคอมเมนต์อัปเดตทันที, จำนวนคนที่กำลังดู
4. หน้า Settings: แก้โปรไฟล์ + อัปโหลด avatar และ banner
5. แท็บ Games / Reviews ในหน้า Profile (แสดงเกมทั้งหมด / รีวิวทั้งหมดของผู้ใช้)

### ❌ ตัดออก
Lists (ถูกลบออกจาก Figma แล้ว), Follow + ยอด followers / following, Wishlist (ทั้งปุ่มใน Game detail และแท็บใน Profile), หน้ารวม Players, Jump to month, ตอบกลับคอมเมนต์ซ้อนชั้น, ⌘K command palette, responsive แบบละเอียด (ทำแค่ให้เปิดบนมือถือได้ไม่พัง)

ปุ่มที่อยู่ในดีไซน์แต่ตัดฟีเจอร์ออก (Follow, Wishlist) ให้ซ่อนไปเลย ไม่ต้องทำปุ่มที่กดแล้วไม่มีอะไรเกิดขึ้น

**จุดเช็กความคืบหน้า:** จบวันที่ 4 ถ้า MVP ยังไม่เสร็จ ให้ตัด Stretch ทั้งหมด แล้วใช้วันที่ 5–6 ทำ MVP ให้เสร็จ

### 🔄 เทียบกับ Figma ล่าสุด (2 ธ.ค. 2026)
**หายไปจาก Figma**
- หน้า Lists และ popup List detail ถูกลบ
- เมนู Lists ใน Navbar (เหลือ Discover, Games, Reviews, Players)
- ส่วน "There's a list for that." ในหน้า Discover
- ส่วน "From my lists" และแท็บ Lists ในหน้า Profile
- ข้อความ "Steam library synced 2 hours ago" ในแถบแท็บของ Profile (ยังเหลืออยู่ในเฟรม Add a favorite game)

**เพิ่มเข้ามา:** แท็บ Settings ในหน้า Profile

**ยังไม่ตรงกัน:** frame "site map" ยังมี `lists game` (your list, other list) และ `popular list` ใน Discover อยู่ ควรลบออกให้ตรงกับดีไซน์

---

## 2. หน้าจอ

| หน้า | Route | สถานะ |
|---|---|---|
| Discover | `/` | MVP |
| Sign in | `/signin` | MVP |
| Sign up | `/signup` | MVP |
| Games | `/games` | MVP |
| Game detail (popup) | `/games?game={appid}` | MVP |
| Reviews | `/reviews` | MVP |
| Write a review (popup) | `/reviews?write=1` | MVP |
| Full review (popup) | `/reviews?review={id}` | MVP |
| Profile | `/u/[username]` | MVP |
| Add favorite (popup) | ในหน้า Profile | MVP |
| Profile แท็บ Games / Reviews | `/u/[username]?tab=games`, `?tab=reviews` | ⭐ (❗ ยังไม่มีในดีไซน์) |
| Settings / Connect Steam | `/settings` (แท็บ Settings ในหน้า Profile ลิงก์มาที่นี่) | ⭐ (❗ ยังไม่มีในดีไซน์) |
| Forgot password | `/forgot-password` | MVP (❗ ยังไม่มีในดีไซน์) |
| About, Community guidelines, Privacy, Terms | `/about`, `/guidelines`, `/privacy`, `/terms` | MVP (❗ ยังไม่มีในดีไซน์ ทำเป็นหน้าข้อความธรรมดา) |
| 404 / empty state | — | MVP (❗ ยังไม่มีในดีไซน์) |

popup ใช้ query param ใน URL (`?game=123`) จะได้กด back เพื่อปิด popup ได้ และแชร์ลิงก์ไปที่ popup ได้

### ใครเข้าหน้าไหนได้
- **เปิดเว็บมาเจอหน้า Discover เลย** ไม่ต้อง login
- **หน้าที่เข้าได้โดยไม่ login:** `/` (Discover), `/signin`, `/signup`, `/forgot-password`, `/auth/callback`, `/about`, `/guidelines`, `/privacy`, `/terms`
- **หน้าอื่นทั้งหมดต้อง login:** Games, Reviews, Profile, Settings และ popup ทุกตัว ถ้ายังไม่ login จะเด้งไป `/signin?next={หน้าที่จะไป}` แล้ว login เสร็จพากลับไปหน้านั้น
- ลิงก์ในหน้า Discover ทุกอัน (Explore all games, การ์ดเกม, ปุ่ม +, Read full review, การ์ดผู้เล่น, เกม spotlight) จะพาไป `/signin` เหมือนกัน ถ้ายังไม่ login
- login อยู่แล้วแต่เข้า `/signin` หรือ `/signup` ให้เด้งกลับ `/`
- ผลที่ตามมา: ลิงก์จาก Share profile เปิดได้เฉพาะคนที่มีบัญชีแล้ว

### ฟีเจอร์ในแต่ละหน้า
- **ทุกหน้า:**
  - Navbar: โลโก้, Discover, Games, Reviews, Players, ช่องค้นหา "Find a game…"
  - เมนู Players: ใน Figma กดแล้วไปหน้า Profile จึงให้ลิงก์ไปโปรไฟล์ตัวเอง และตอน login แล้วแสดงชื่อผู้ใช้ (`display_name`) สีเขียว ตัวหนา แทนคำว่า Players
  - ช่องค้นหาใน Navbar: พิมพ์แล้วกด Enter ไปที่ `/games?q=...` (ไม่ทำ ⌘K)
  - ตอนยังไม่ login เมนู Games, Reviews, Players และช่องค้นหายังแสดงอยู่ แต่กดแล้วไป `/signin`
  - ❗ ดีไซน์ยังไม่มีปุ่ม Sign in / avatar ใน Navbar ต้องเพิ่มเอง
  - Footer: About, Community guidelines, Privacy, Terms, Find us on Discord
- **Discover:**
  - Hero: ปุ่ม Sign up, ลิงก์ "or sign in", ข้อความใต้ปุ่ม
  - เกมเด่น (In the spotlight): ชื่อ, คะแนน, ปี, แนวเกม, จำนวนรีวิว, ลูกศรเปิด Game detail
  - จุดเด่น 3 ข้อ
  - Popular this week: 6 เกม + ลิงก์ "Explore all games"
  - รีวิวยอดนิยม 2 อัน + ลิงก์ "Read more reviews"
  - การ์ดผู้เล่นแนะนำ: avatar, ชื่อ, @handle, bio, สถิติ, 4 เกมโปรด (ซ่อนปุ่ม Follow และยอด followers)
- **Sign in:** email, password (แสดง/ซ่อนได้), ลิงก์ Forgot password, ลิงก์ไป Sign up, ภาพ + เกม spotlight ด้านซ้าย
- **Sign up:** username, email, password (แสดง/ซ่อนได้, ยาวอย่างน้อย 8 ตัว), ข้อความยอมรับ Terms และ Privacy Policy (ลิงก์ไปหน้า static), ลิงก์ไป Sign in
- **Games:**
  - ตัวกรองแนวเกม (checkbox), Platform, ปีที่ออก, ปุ่ม Reset filters
  - ช่องค้นหา, เรียงลำดับ (Most played), แท็บ This month / This week / All time, จำนวนผลลัพธ์
  - การ์ดเกม: อันดับ, ปุ่ม +, ปี, แนวเกม, คะแนน, จำนวนคนเล่นเดือนนี้
  - แบ่งหน้า: "Showing 1–8 of N", เลขหน้า, Next
- **Game detail (popup):** ปก, tagline, ชื่อ, ปี, แนวเกม, คะแนน, About the game, ปุ่ม Add to my games / View reviews, Developer, Publisher (ซ่อนปุ่ม Wishlist)
  - Steam ไม่มี tagline ให้ใช้ประโยคแรกของ `short_description` หรือไม่แสดง
- **Reviews:**
  - แท็บ Most loved / All reviews, ปุ่ม Write a review, ตัวกรอง (เกม, ดาว, ปี)
  - จัดกลุ่มตามเดือน + จำนวนรีวิวของเดือน, ปุ่ม "Load {เดือนก่อนหน้า}"
  - การ์ดรีวิว: ปก, avatar (หรืออักษรย่อถ้าไม่มีรูป), username, ชั่วโมงเล่น, วันที่, ชื่อเกม, ปี, ดาว, ข้อความย่อ, ยอด like, ยอดคอมเมนต์, Read full review
  - sidebar: การ์ด "Great reviews don't all agree" + ลิงก์ Community guidelines, เกมที่มีคนรีวิวเยอะเดือนนี้
- **Write a review (popup):**
  - ค้นหาและเลือกเกม (แสดงเกมที่เลือกพร้อม ✓ Selected)
  - ดาว 1–5 พร้อมข้อความกำกับแต่ละระดับ (เช่น 5 = "An all-time favorite")
  - ชั่วโมงเล่น, ข้อความรีวิว (สูงสุด 5,000 ตัว + ตัวนับ), ช่องติ๊ก spoiler
  - "Reviewing as" + avatar, ปุ่ม Cancel / Publish review
  - ถ้าเคยรีวิวเกมนั้นแล้ว ให้เปิดรีวิวเดิมขึ้นมาแก้ (เพราะ 1 คนรีวิว 1 เกมได้ครั้งเดียว)
  - ป้าย DRAFT ใช้แสดงสถานะเฉยๆ ไม่ต้องทำระบบบันทึกร่าง
- **Full review (popup):**
  - ปก, ชื่อเกม, ดาว, ปี, ผู้เขียน, ชั่วโมงเล่น, วันที่, ข้อความเต็ม, like, ยอดคอมเมนต์
  - คอมเมนต์: ช่องพิมพ์ + Post, รายการคอมเมนต์ (avatar, ชื่อ, วันที่, Like, Reply)
  - Reply: ไม่ซ้อนชั้น กดแล้วเติม `@username` ลงในช่องพิมพ์
  - ❗ ดีไซน์ยังไม่มีปุ่มแก้ไข / ลบ รีวิวและคอมเมนต์ของตัวเอง ใช้เมนู "⋯" เล็กๆ
- **Profile:**
  - banner + caption, avatar, ชื่อ, @handle, bio, วันที่สมัคร, ลิงก์ Steam profile ↗
  - ปุ่ม Share profile (คัดลอกลิงก์), ซ่อนปุ่ม Follow
  - สถิติ: games played, reviews (ซ่อน followers / following)
  - แท็บ: Overview, Games, Reviews, Settings (Settings เห็นเฉพาะเจ้าของโปรไฟล์; ซ่อน Wishlist)
  - Top 5 favorites: อันดับ 01–05, ปุ่ม − ลบ, ช่องว่าง "Add favorite" เปิด popup, ตัวนับ "4 / 5 favorites"
  - Recently played (⭐ Steam): สถานะ, ดาวที่ผู้ใช้ให้, ชั่วโมงรวม, ชั่วโมงช่วงหลัง, วันที่เล่นล่าสุด, ลิงก์ "All N games", ข้อความสรุป "X hours played in the last 2 weeks · Playtime imported from Steam"
  - Recent reviews + ลิงก์ "All N reviews"
- **Add a favorite game (popup):** ค้นหาเกม + ปุ่มล้าง, จำนวนผลลัพธ์, ผลลัพธ์ (ปก, ชื่อ, ปี, developer, แนวเกม, ปุ่ม Add), แถบความจุ "4 of 5 favorites · 1 slot available"

---

## 3. Design system (ดึงค่าจาก Figma)

### สี
| Token | ค่า | ใช้กับ |
|---|---|---|
| `bg` | `#101213` | พื้นหลังหน้าเว็บ, navbar |
| `surface` | `#191c1e` | การ์ด, ช่อง input, ช่องค้นหา |
| `border` | `#303537` | เส้นขอบการ์ด |
| `border-image` | `rgba(255,255,255,0.09)` | เส้นขอบรอบปกเกม |
| `text` | `#f5f5ef` | ข้อความหลัก, หัวข้อ |
| `text-muted` | `#a4abad` | ข้อความรอง, เมนูที่ไม่ได้เลือก, คำอธิบาย |
| `text-subtle` | `#727b7d` | ข้อมูลเสริม (ปี, จำนวน, placeholder) |
| `accent` | `#c0f471` | ปุ่มหลัก, ดาว, eyebrow, คะแนน |
| `on-accent` | `#17200d` | ข้อความบนปุ่มสี accent |
| `accent-soft` | `#26351f` | พื้นหลังปุ่มรอง เช่น Follow + |
| `overlay` | `rgba(17,22,22,0.81)` + ขอบ `rgba(255,255,255,0.21)` | ปุ่มที่วางบนรูป (+ บนปกเกม) |
| `scrim` | gradient โปร่งใส 35% → `rgba(0,0,0,0.85)` | ไล่เงาด้านล่างปกเกมให้อ่านชื่อได้ |

### ฟอนต์
- **Space Grotesk:** หัวข้อ, โลโก้, ชื่อเกมบนปก, ตัวเลขสถิติ
- **Inter:** ข้อความทั่วไปทั้งหมด

| ระดับ | ฟอนต์ | ขนาด / line-height | น้ำหนัก |
|---|---|---|---|
| Hero | Space Grotesk | 66px / 1.04 | Bold |
| หัวข้อ section | Space Grotesk | 30px | Bold |
| โลโก้ | Space Grotesk | 28px | Bold |
| ชื่อบนปกเกม | Space Grotesk | 26px / 1.02, ตัวพิมพ์ใหญ่ | Bold |
| ตัวเลขสถิติ | Space Grotesk | 21px | Regular |
| Body ใหญ่ | Inter | 16px / 1.65 | Regular |
| ปุ่ม | Inter | 14px | Semibold |
| เมนู, ลิงก์ | Inter | 13px | Medium (เมนูที่เลือก: Semibold) |
| ข้อความเล็ก | Inter | 12px | Regular |
| Meta (ปี, จำนวน) | Inter | 11px | Regular |
| Eyebrow | Inter | 11px (ในการ์ด 10px), ตัวพิมพ์ใหญ่, สี accent | Semibold |

หัวข้อหน้าอื่นๆ เช่น "Every player has a story." และหัวข้อ popup ยังไม่ได้วัดขนาด ให้เปิด Figma ดูตอนทำหน้านั้น

### Layout และระยะ
- ดีไซน์กว้าง 1440px, เนื้อหากว้าง **1296px** (padding ซ้ายขวา 72px)
- Navbar สูง 88px
- Section: padding บนล่าง 48px, ระยะห่างระหว่างหัวข้อกับเนื้อหา ~25px
- Grid การ์ดเกม: ห่างกัน 20px
- ปกเกม: อัตราส่วน **3:4** (199×264), มุมโค้ง 5px

### มุมโค้ง
- `5px`: ปุ่ม, input, ปกเกม, ปุ่มเล็ก
- `10px`: การ์ด, popup
- `100px`: avatar

### Component หลัก
| Component | สเปก |
|---|---|
| ปุ่มหลัก | สูง 46px, padding ซ้ายขวา 20px, พื้น `accent`, ตัวอักษร `on-accent`, มุม 5px, มีไอคอนลูกศรขวา |
| ปุ่มรอง | สูง 30px, padding ซ้ายขวา 12px, พื้น `accent-soft`, ตัวอักษร `accent` 11px |
| ปุ่มขอบ | พื้นโปร่งใส, ขอบ `border` (ใช้กับ Add to my games, View reviews, Cancel, Share profile) |
| ช่องค้นหา | สูง 38px, พื้น `surface`, มุม 5px, ไอคอนแว่นขยาย 16px |
| การ์ด | พื้น `surface`, ขอบ 1px `border`, มุม 10px, padding 24px |
| ปกเกม | ขอบ `border-image`, scrim ด้านล่าง, ชื่อเกมตัวพิมพ์ใหญ่, ปุ่ม + (28×28, `overlay`) มุมขวาบน |
| ดาว | ★ สี `accent` |

### ไอคอน
ใช้ **lucide-react** (ไอคอนใน Figma มีชื่อตรงกับ Lucide): `search`, `arrow-right`, `arrow-up-right`, `plus`, `heart`, `message-circle`, `gamepad-2`, `book-open`, `compass`, `eye`, `x`, `chevron-down`, `sliders-horizontal`, `layers`, `share-2`, `refresh-cw`, `flame`, `messages-square`, `image`, `circle-x`, `check`, `eye-off`, `log-out`

โลโก้ ✱ ใช้ไอคอน `asterisk` สี `accent`

### ตั้งค่าใน Tailwind v4 (`app/globals.css`)
```css
@import "tailwindcss";

@theme {
  --color-bg: #101213;
  --color-surface: #191c1e;
  --color-border: #303537;
  --color-text: #f5f5ef;
  --color-text-muted: #a4abad;
  --color-text-subtle: #727b7d;
  --color-accent: #c0f471;
  --color-on-accent: #17200d;
  --color-accent-soft: #26351f;

  --font-sans: var(--font-inter);
  --font-display: var(--font-space-grotesk);

  --radius-sm: 5px;
  --radius-card: 10px;
}

body { @apply bg-bg text-text font-sans antialiased; }
```
โหลดฟอนต์ด้วย `next/font/google` (`Inter`, `Space_Grotesk`) แล้วตั้ง `variable` เป็น `--font-inter` และ `--font-space-grotesk`

---

## 4. โครงสร้างโปรเจกต์

```
app/
  layout.tsx                 # Navbar, Footer, Toaster, ฟอนต์
  page.tsx                   # Discover
  signin/page.tsx
  signup/page.tsx
  forgot-password/page.tsx
  games/page.tsx             # + popup Game detail (?game=)
  reviews/page.tsx           # + popup Write / Full review
  u/[username]/page.tsx      # Profile (+ ?tab=games / reviews)
  settings/page.tsx          # ⭐ แก้โปรไฟล์, Connect Steam
  (static)/about/page.tsx    # หน้าข้อความของ footer
  (static)/guidelines/page.tsx
  (static)/privacy/page.tsx
  (static)/terms/page.tsx
  auth/callback/route.ts     # รับลิงก์ยืนยัน email / reset password
  api/steam/connect/route.ts # ⭐
  api/steam/callback/route.ts# ⭐
  not-found.tsx
components/
  ui/                        # shadcn: dialog, select, checkbox, tabs, button
  layout/                    # Navbar, UserMenu, Footer
  game/                      # GameCard, GameCover, GameDetailModal
  review/                    # ReviewCard, StarRating, WriteReviewModal, FullReviewModal, CommentList
  profile/                   # ProfileHeader, ProfileTabs, FavoriteShelf, AddFavoriteModal, RecentlyPlayed
actions/                     # Server Actions: reviews, comments, likes, favorites, profile
lib/
  supabase/client.ts         # client ฝั่งเบราว์เซอร์
  supabase/server.ts         # client ฝั่ง server (อ่าน cookie)
  steam.ts                   # ฟังก์ชันเรียก Steam API
  validators.ts              # zod schema
  format.ts                  # ตัวเลข 24.8k, วันที่
middleware.ts                # refresh session ของ Supabase (Next.js 16 เปลี่ยนชื่อเป็น proxy.ts)
scripts/seed-games.mjs       # ดึงเกมจาก Steam ลง DB
supabase/schema.sql          # ตาราง + RLS + trigger
```

### หลักการเขียนโค้ด
- **อ่านข้อมูล:** ใน Server Component เรียก Supabase ตรงๆ
- **เขียนข้อมูล:** ผ่าน Server Action เสมอ และตรวจ input ด้วย zod ก่อนบันทึก
- **Client Component:** ใช้เฉพาะส่วนที่ต้องโต้ตอบ เช่น popup, ปุ่ม like, ฟอร์ม, ช่องค้นหา
- **ข้อความจากผู้ใช้:** แสดงผ่าน React ตามปกติ ห้ามใช้ `dangerouslySetInnerHTML`

---

## 5. Database

### ตาราง
```sql
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text,
  avatar_url text,
  banner_url text,
  bio text check (char_length(bio) <= 160),
  steam_id text unique,
  steam_synced_at timestamptz,
  created_at timestamptz not null default now()
);

create table games (
  appid int primary key,                 -- Steam App ID
  name text not null,
  short_description text,
  header_url text,                       -- รูปแนวนอนจาก Steam
  cover_url text,                        -- รูปแนวตั้ง library_600x900
  genres text[] not null default '{}',
  release_year int,
  developer text,
  publisher text
);

create table reviews (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles on delete cascade,
  appid int not null references games,
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 1 and 5000),
  hours_played numeric(7,1),
  is_spoiler boolean not null default false,
  is_verified boolean not null default false,  -- ตั้งค่าโดย server จากข้อมูล Steam เท่านั้น
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, appid)                      -- 1 คนรีวิว 1 เกมได้ครั้งเดียว
);

create table review_likes (
  user_id uuid references profiles on delete cascade,
  review_id bigint references reviews on delete cascade,
  primary key (user_id, review_id)
);

create table comments (
  id bigint generated always as identity primary key,
  review_id bigint not null references reviews on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table comment_likes (
  user_id uuid references profiles on delete cascade,
  comment_id bigint references comments on delete cascade,
  primary key (user_id, comment_id)
);

create table favorites (
  user_id uuid references profiles on delete cascade,
  appid int references games,
  position smallint not null check (position between 1 and 5),
  primary key (user_id, position),
  unique (user_id, appid)
);

-- ⭐ Steam
create table user_games (
  user_id uuid references profiles on delete cascade,
  appid int not null,
  name text,
  playtime_minutes int not null default 0,
  playtime_2weeks int not null default 0,
  last_played_at timestamptz,
  primary key (user_id, appid)
);
```

### สร้าง profile อัตโนมัติตอนสมัคร
ตอน Sign up ส่ง `username` ไปใน `options.data` แล้วใช้ trigger บน `auth.users` สร้างแถวใน `profiles` จาก `raw_user_meta_data->>'username'`

### RLS (เปิดทุกตาราง)
| ตาราง | อ่าน | เพิ่ม / แก้ / ลบ |
|---|---|---|
| `profiles` | ทุกคน | เฉพาะเจ้าของ (`auth.uid() = id`) |
| `games` | ทุกคน | ไม่มีใครแก้ผ่านเว็บ (ใช้ script ด้วย service role) |
| `reviews` | ทุกคน | เฉพาะเจ้าของ (`auth.uid() = user_id`) |
| `review_likes`, `comment_likes` | ทุกคน | เฉพาะเจ้าของ |
| `comments` | ทุกคน | เพิ่มได้เมื่อ login, แก้ / ลบได้เฉพาะเจ้าของ |
| `favorites` | ทุกคน | เฉพาะเจ้าของ |
| `user_games` | ทุกคน (ใช้แสดงในโปรไฟล์) | server เท่านั้น |

### ข้อมูลที่คำนวณ
- **จำนวน like และคอมเมนต์:** ดึงพร้อมกันด้วย `select('*, review_likes(count), comments(count)')`
- **คะแนนเฉลี่ยของเกม:** ใช้ view `game_stats` (avg rating, จำนวนรีวิว)
- **"played this month":** ยังไม่มีข้อมูลจริง ใช้จำนวนรีวิวของเดือนนั้นแทน หรือจำนวนผู้ใช้ใน `user_games` ที่ `playtime_2weeks > 0`

---

## 6. Auth

- ใช้ **Supabase Auth** แบบ email + password
- Supabase ออก JWT เก็บใน cookie ให้อัตโนมัติผ่าน `@supabase/ssr` จึงไม่ต้องลง `jsonwebtoken` หรือ `bcrypt` เอง
- **ฝั่ง server ใช้ `supabase.auth.getUser()` เพื่อเช็กว่าใคร login อยู่** ห้ามใช้ `getSession()` เช็กสิทธิ์ เพราะไม่ได้ตรวจว่า token ถูกต้อง
- ลืมรหัสผ่าน: `resetPasswordForEmail()` → ลิงก์ในอีเมลกลับมาที่ `/auth/callback` → หน้าตั้งรหัสใหม่
- หน้าที่ต้อง login: ทุกหน้ายกเว้น Discover, หน้า auth และหน้า static (รายการเต็มอยู่ในหัวข้อ 2 "ใครเข้าหน้าไหนได้")
- Sign out: อยู่ในเมนู avatar ที่ Navbar เรียก `supabase.auth.signOut()` แล้วกลับหน้าแรก

### กันหน้าที่ต้อง login (ใน `middleware.ts`)
```ts
const PUBLIC = ['/', '/signin', '/signup', '/forgot-password', '/auth/callback',
                '/about', '/guidelines', '/privacy', '/terms'];

// หลัง refresh session ของ Supabase แล้ว
const { data: { user } } = await supabase.auth.getUser();
const path = request.nextUrl.pathname;

if (!user && !PUBLIC.includes(path)) {
  const url = new URL('/signin', request.url);
  url.searchParams.set('next', path + request.nextUrl.search);
  return NextResponse.redirect(url);
}
if (user && (path === '/signin' || path === '/signup')) {
  return NextResponse.redirect(new URL('/', request.url));
}
```
- ตั้ง `matcher` ให้ข้ามไฟล์ static (`_next`, รูป, `favicon.ico`)
- หลัง login สำเร็จ พาไปที่ค่า `next` **เฉพาะเมื่อขึ้นต้นด้วย `/` และไม่ขึ้นต้นด้วย `//`** ถ้าไม่ผ่านให้ไป `/` (กันการพาผู้ใช้ไปเว็บอื่น)
- middleware แค่พาไปหน้า signin เท่านั้น Server Action ทุกตัวยังต้องเช็ก `getUser()` เองอีกรอบ

---

## 7. Steam

### ข้อมูลเกม (seed ครั้งเดียว)
- `scripts/seed-games.mjs` ดึงข้อมูลจาก `https://store.steampowered.com/api/appdetails?appids={id}` สำหรับเกม 60–100 เกม แล้ว upsert ลงตาราง `games`
- รันด้วย `node --env-file=.env.local scripts/seed-games.mjs`
- Steam จำกัดประมาณ 200 request / 5 นาที ให้หน่วงเวลาระหว่าง request
- รูปปกแนวตั้ง: `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{appid}/library_600x900.jpg` (บางเกมไม่มี ให้ใช้ `header_url` แทน)
- เพิ่มโดเมนรูปของ Steam ใน `next.config` → `images.remotePatterns`

### ⭐ Connect Steam
1. ผู้ใช้ที่ login แล้วกด Connect Steam → `/api/steam/connect` พาไปหน้า login ของ Steam (OpenID 2.0)
2. Steam ส่งกลับมาที่ `/api/steam/callback`
3. server ส่งข้อมูลกลับไปถาม Steam (`openid.mode=check_authentication`) ต้องได้ `is_valid:true` **ห้ามข้ามขั้นนี้**
4. ดึง SteamID (17 หลัก) จาก `openid.claimed_id` แล้วบันทึกลง `profiles.steam_id`
5. ดึงเกมจาก `IPlayerService/GetOwnedGames/v1` (ใส่ `include_appinfo=1`) แล้ว upsert ลง `user_games`

| API | ใช้ทำ |
|---|---|
| `ISteamUser/GetPlayerSummaries/v2` | ชื่อ, avatar, ลิงก์โปรไฟล์ Steam |
| `IPlayerService/GetOwnedGames/v1` | จำนวนเกม, ชั่วโมงเล่นรวม |
| `IPlayerService/GetRecentlyPlayedGames/v1` | Recently played, ชั่วโมงช่วง 2 สัปดาห์ |

- `STEAM_API_KEY` ใช้ฝั่ง server เท่านั้น
- ถ้าผู้ใช้ตั้ง Game details เป็น private จะได้ผลว่าง ให้แสดงข้อความบอกวิธีตั้งค่า
- **Verified playtime:** ตอนบันทึกรีวิว server เช็กใน `user_games` ถ้ามีเกมนั้น ให้ตั้ง `is_verified = true` และใช้ชั่วโมงจาก Steam
- Sync ใหม่: ปุ่ม "Sync now" ในหน้า Settings
- **สถานะใน Recently played:** Steam ไม่มีข้อมูล Playing / Completed / Replaying ให้แสดง "Playing" เมื่อ `playtime_2weeks > 0` นอกนั้นไม่ต้องแสดงสถานะ
- **ดาวใน Recently played:** ใช้คะแนนจากรีวิวของผู้ใช้สำหรับเกมนั้น ถ้ายังไม่ได้รีวิวให้แสดงปุ่ม "Review"

---

## 8. ⭐ Real-time

ใช้ **Supabase Realtime** (อยู่ใน supabase-js) แทน Socket.IO เพราะ Vercel เป็น serverless เปิด WebSocket server ค้างไว้ไม่ได้

| ฟีเจอร์ | วิธี |
|---|---|
| คอมเมนต์ใหม่โผล่เองใน Full review | `postgres_changes` บนตาราง `comments` กรองด้วย `review_id` |
| ยอด like อัปเดตทันที | `postgres_changes` บนตาราง `review_likes` |
| "มีรีวิวใหม่ ↑" ในหน้า Reviews | `postgres_changes` (INSERT) บนตาราง `reviews` |
| "🟢 N คนกำลังดูเกมนี้" | Presence บน channel `game-{appid}` |

ต้องเปิด Realtime ให้ตารางที่ใช้ใน Supabase Dashboard

> ❓ รอยืนยัน: อาจารย์กำหนดให้ใช้ Socket.IO หรือไม่ ถ้ากำหนด ต้องแยก socket server ไป deploy ที่ Render หรือ Railway (ใช้เวลาเพิ่ม 1–2 วัน)

---

## 9. ⭐ อัปโหลดรูป

- Supabase Storage bucket `avatars` (public, จำกัด 2 MB, รับ jpeg / png / webp)
- path: `{user_id}/avatar.{ext}` และ `{user_id}/banner.{ext}`
- policy: insert, update, select ได้เฉพาะโฟลเดอร์ที่ชื่อตรงกับ `auth.uid()`
- เก็บ URL ลง `profiles.avatar_url` / `banner_url` (ต่อท้าย `?v={timestamp}` กัน cache รูปเก่า)
- รูปเกมไม่ต้องอัปโหลด ใช้ URL จาก Steam CDN

---

## 10. Library

| Library | ใช้ทำ | ช่วง |
|---|---|---|
| `next`, `react`, `tailwindcss` | framework + CSS | วันที่ 1 |
| `@supabase/supabase-js`, `@supabase/ssr` | database, auth, storage, realtime | วันที่ 1 |
| `shadcn/ui` | Dialog, Select, Checkbox, Tabs | วันที่ 1 |
| `lucide-react` | ไอคอน | วันที่ 1 |
| `zod` | ตรวจ input ใน Server Action | วันที่ 1 |
| `dayjs` | "2 hours ago", "18 Oct" | วันที่ 1 |
| `use-debounce` | หน่วงการค้นหาตอนพิมพ์ | วันที่ 1 |
| `sonner` | toast แจ้งผล | วันที่ 1 |
| `prettier`, `prettier-plugin-tailwindcss` | จัดรูปแบบโค้ด (dev) | วันที่ 1 |
| `chart.js`, `react-chartjs-2` | ⭐ กราฟคะแนน | วันที่ 6 |
| `@dnd-kit/core`, `@dnd-kit/sortable` | ⭐ ลากเรียงเกมโปรด | ถ้ามีเวลา |
| `motion` | ⭐ animation popup | ถ้ามีเวลา |

ของในตัวที่ใช้แทน library: `next/image`, `next/font`, `fetch`, `Intl.NumberFormat` (24.8k), `useOptimistic` (like), `useActionState` (ฟอร์ม)

---

## 11. แผน 7 วัน

| วัน | คน A (Frontend) | คน B (Backend / Data) |
|---|---|---|
| 1 อ. | **ร่วมกัน:** สร้างโปรเจกต์, GitHub, deploy Vercel, ตกลงชื่อตารางและฟิลด์<br>Design tokens, ฟอนต์, Navbar, Footer, Modal | Supabase project, `schema.sql` + RLS + trigger, seed เกมจาก Steam |
| 2 พ. | GameCard, GameCover, StarRating, ReviewCard<br>หน้า Games + Game detail | Auth (signin, signup, forgot password, middleware)<br>query ค้นหา กรอง แบ่งหน้า |
| 3 พฤ. | UI Sign in / Sign up<br>หน้า Reviews + Write a review | Server Actions: รีวิว, like, คอมเมนต์ |
| 4 ศ. | Full review + คอมเมนต์<br>หน้า Discover | ข้อมูล Profile, favorites (สูงสุด 5), ข้อมูลหน้าแรก<br>**→ MVP เสร็จ** |
| 5 ส. | หน้า Profile + Add favorite | ⭐ Connect Steam + Verified + Recently played |
| 6 อา. | ⭐ หน้า Settings / กราฟคะแนน / responsive | ⭐ Realtime / อัปโหลดรูป / แท็บ Games, Reviews ใน Profile |
| 7 จ. | **ร่วมกัน:** แก้บั๊ก, ข้อมูลตัวอย่าง, deploy, ซ้อม demo<br>**หยุดเพิ่มฟีเจอร์ตั้งแต่เที่ยง** | |

### กติกาทีม
- แยก branch `a/...` และ `b/...`, merge เข้า `main` ทุกเย็น, pull ทุกเช้า
- คน A ใช้ข้อมูลปลอมทำ UI ไปก่อนได้ ไม่ต้องรอคน B
- ทุกคนต้องอธิบายโค้ดของตัวเองได้ตอนนำเสนอ

---

## 12. Checklist ความปลอดภัย
- [ ] เปิด RLS ทุกตาราง และทดสอบว่าแก้ข้อมูลของคนอื่นไม่ได้
- [ ] ตรวจ input ทุก Server Action ด้วย zod
- [ ] เช็กผู้ใช้ด้วย `getUser()` ฝั่ง server
- [ ] ลองเปิดทุกหน้าตอนยังไม่ login: เข้าได้แค่ Discover, หน้า auth และหน้า static ที่เหลือต้องเด้งไป `/signin`
- [ ] ค่า `next` ตอน redirect หลัง login ต้องเป็น path ในเว็บเท่านั้น
- [ ] `SUPABASE_SERVICE_ROLE_KEY` และ `STEAM_API_KEY` ไม่มีขึ้นต้นด้วย `NEXT_PUBLIC_` และไม่ถูกใช้ในฝั่งเบราว์เซอร์
- [ ] `.env.local` ไม่ถูก commit (`.gitignore` มี `.env*` แล้ว)
- [ ] ไม่ใช้ `dangerouslySetInnerHTML` กับข้อความจากผู้ใช้
- [ ] Steam OpenID ตรวจ `check_authentication` ทุกครั้ง
- [ ] `is_verified` ตั้งค่าโดย server เท่านั้น ผู้ใช้ส่งค่ามาเองไม่ได้

---

## 13. คำถามที่ยังค้าง / งานดีไซน์ที่ต้องเพิ่ม
- [ ] อาจารย์กำหนดให้ใช้ Socket.IO ไหม
- [ ] อาจารย์อนุญาตให้ใช้ AI ช่วยเขียนโค้ดไหม (ต้องระบุในรายงานหรือเปล่า)
- [ ] เกณฑ์ให้คะแนน (rubric)
- [ ] ลบ Lists ออกจาก frame "site map" ใน Figma ให้ตรงกับดีไซน์ (หรือถ้าจะเอา Lists กลับมา ต้องกู้หน้า Lists คืนและเพิ่มตารางใน DB)
- [ ] ปุ่ม + บนการ์ดเกม และ "Add to my games" ทำอะไร: แนะนำให้เปิด Write a review โดยเลือกเกมนั้นไว้ให้ (ไม่ต้องสร้างตารางใหม่)
- [ ] ดีไซน์ที่ยังไม่มี:
  - Navbar ตอน login แล้ว (avatar + เมนู) และปุ่ม Sign in ตอนยังไม่ login
  - Settings / Connect Steam, Edit profile
  - แท็บ Games และ Reviews ในหน้า Profile
  - ปุ่มแก้ไข / ลบ รีวิวและคอมเมนต์
  - Forgot password, หน้า About / Guidelines / Privacy / Terms
  - 404, empty state (ยังไม่มีรีวิว, ยังไม่มีเกมโปรด, ค้นหาไม่เจอ), หน้ามือถือ
- [ ] เฟรม Add a favorite game ยังเป็นแท็บแบบเก่า (มี Lists, ไม่มี Settings) ให้แก้ให้ตรงกับหน้า Profile
- [ ] ตัวกรอง Platform ในหน้า Games: เอา PlayStation / Xbox / Switch ออก เพราะข้อมูลจาก Steam มีแค่ PC
- [ ] ช่อง Hours played: ดึงจาก Steam อัตโนมัติเมื่อเชื่อม Steam แล้ว
- [ ] ใช้ชื่อปุ่มเรียงรีวิวให้ตรงกัน ("Most loved" หรือ "Popular reviews")
- [ ] เครดิต "Data provided by Steam" ที่ footer
