# Afterplay — Design Doc

เว็บรีวิวเกม Steam: ผู้ใช้เขียนรีวิว เก็บเกมโปรด สร้างลิสต์ และดึงประวัติการเล่นจาก Steam มาแสดงในโปรไฟล์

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
- เขียนรีวิว, หน้า Reviews, popup Full review, like, คอมเมนต์ (ชั้นเดียว)
- หน้า Profile: สถิติ, Top 5 favorites, popup Add favorite, รีวิวล่าสุด

### ⭐ Stretch (ทำตามลำดับ ถ้า MVP เสร็จตามกำหนด)
1. เชื่อม Steam + ป้าย ✓ Verified playtime + ส่วน Recently played
2. Lists: สร้าง แก้ไข เพิ่มเกม like และบันทึกลิสต์
3. กราฟการกระจายคะแนนในหน้าเกม
4. Real-time: like และคอมเมนต์อัปเดตทันที, จำนวนคนที่กำลังดู
5. แก้โปรไฟล์ + อัปโหลด avatar และ banner

### ❌ ตัดออก
Follow, Wishlist, หน้ารวม Players, Jump to month, ตอบกลับคอมเมนต์ซ้อนชั้น, ⌘K command palette, responsive แบบละเอียด (ทำแค่ให้เปิดบนมือถือได้ไม่พัง)

**จุดเช็กความคืบหน้า:** จบวันที่ 4 ถ้า MVP ยังไม่เสร็จ ให้ตัด Stretch ทั้งหมด แล้วใช้วันที่ 5–6 ทำ MVP ให้เสร็จ

---

## 2. หน้าจอ (อ้างอิง Figma)

| หน้า | Route | Figma node | สถานะ |
|---|---|---|---|
| Discover | `/` | `22:1985` | MVP |
| Sign in | `/signin` | `52:98` | MVP |
| Sign up | `/signup` | `52:168` | MVP |
| Games | `/games` | `32:4535` | MVP |
| Game detail (popup) | `/games?game={appid}` | `64:445` | MVP |
| Reviews | `/reviews` | `32:4810` | MVP |
| Write a review (popup) | `/reviews?write=1` | `73:677` | MVP |
| Full review (popup) | `/reviews?review={id}` | `38:581` | MVP |
| Profile | `/u/[username]` | `36:877` | MVP |
| Add favorite (popup) | ในหน้า Profile | `69:862` | MVP |
| Lists | `/lists` | `32:5123` | ⭐ |
| List detail (popup) | `/lists?list={id}` | `66:190` | ⭐ |
| Settings / Connect Steam | `/settings` | ❗ ยังไม่มีในดีไซน์ | ⭐ |
| Forgot password | `/forgot-password` | ❗ ยังไม่มีในดีไซน์ | MVP |
| 404 / empty state | — | ❗ ยังไม่มีในดีไซน์ | MVP |

popup ใช้ query param ใน URL (`?game=123`) จะได้กด back เพื่อปิด popup ได้ และแชร์ลิงก์ไปที่ popup ได้

### ฟีเจอร์ในแต่ละหน้า
- **ทุกหน้า:** Navbar (Discover, Games, Reviews, Lists, Players + ช่องค้นหา), Footer (About, Community guidelines, Privacy, Terms, Discord)
- **Discover:** Hero + ปุ่ม Sign up, เกมเด่น (Spotlight), จุดเด่น 3 ข้อ, เกมยอดนิยม 6 เกม, รีวิวยอดนิยม 2 อัน, การ์ดผู้เล่นแนะนำ, ลิสต์ยอดนิยม 3 อัน
- **Sign in / Sign up:** email, password (แสดง/ซ่อนได้, ยาวอย่างน้อย 8 ตัว), username (เฉพาะ Sign up), ลิงก์ลืมรหัสผ่าน
- **Games:**
  - ตัวกรองแนวเกมและปี, ช่องค้นหา, เรียงลำดับ, แท็บช่วงเวลา, แบ่งหน้า
  - การ์ดเกม: อันดับ, ปุ่ม +, ปี, แนวเกม, คะแนน, จำนวนคนเล่น
- **Game detail:** ปก, tagline, ชื่อ, ปี, แนวเกม, คะแนน, คำอธิบาย, ปุ่ม Add to my games / Wishlist / View reviews, Developer, Publisher
- **Reviews:** แท็บ Most loved / All reviews, ปุ่ม Write a review, ตัวกรอง (เกม, ดาว, ปี), จัดกลุ่มตามเดือน, Load more, sidebar เกมที่มีคนพูดถึงเยอะ
- **Write a review:** ค้นหาและเลือกเกม, ดาว 1–5 พร้อมข้อความกำกับ, ชั่วโมงเล่น, ข้อความรีวิว (สูงสุด 5,000 ตัว + ตัวนับ), ช่องติ๊ก spoiler
- **Full review:** รีวิวเต็ม, like, คอมเมนต์ (Post, Like, Reply)
- **Profile:** banner, avatar, ชื่อ, @handle, bio, สถิติ, แท็บ, Top 5 favorites (+/−), Recently played, Recent reviews, From my lists
- **Lists:** Your lists (Public/Private), ลิสต์จากชุมชน, chip กรองตาม tag, ค้นหา, ปุ่ม Create a list, popup List detail (Save, Like)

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
| ปุ่มขอบ | พื้นโปร่งใส, ขอบ `border` (ใช้กับ Wishlist, View reviews, Cancel) |
| ช่องค้นหา | สูง 38px, พื้น `surface`, มุม 5px, ไอคอนแว่นขยาย 16px |
| การ์ด | พื้น `surface`, ขอบ 1px `border`, มุม 10px, padding 24px |
| ปกเกม | ขอบ `border-image`, scrim ด้านล่าง, ชื่อเกมตัวพิมพ์ใหญ่, ปุ่ม + (28×28, `overlay`) มุมขวาบน |
| ดาว | ★ สี `accent` |

### ไอคอน
ใช้ **lucide-react** (ไอคอนใน Figma มีชื่อตรงกับ Lucide): `search`, `arrow-right`, `arrow-up-right`, `plus`, `heart`, `message-circle`, `gamepad-2`, `book-open`, `compass`, `eye`, `x`, `chevron-down`, `sliders-horizontal`, `layers`, `share-2`, `refresh-cw`, `lock`, `globe`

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
  lists/page.tsx             # ⭐
  u/[username]/page.tsx      # Profile
  settings/page.tsx          # ⭐ แก้โปรไฟล์, Connect Steam
  auth/callback/route.ts     # รับลิงก์ยืนยัน email / reset password
  api/steam/connect/route.ts # ⭐
  api/steam/callback/route.ts# ⭐
  not-found.tsx
components/
  ui/                        # shadcn: dialog, select, checkbox, tabs, button
  layout/                    # Navbar, Footer
  game/                      # GameCard, GameCover, GameDetailModal
  review/                    # ReviewCard, StarRating, WriteReviewModal, FullReviewModal, CommentList
  profile/                   # ProfileHeader, FavoriteShelf, AddFavoriteModal
  list/                      # ListCard, ListDetailModal  ⭐
actions/                     # Server Actions: reviews, comments, likes, favorites, lists, profile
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

-- ⭐ Lists
create table lists (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  description text check (char_length(description) <= 300),
  tag text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table list_items (
  list_id bigint references lists on delete cascade,
  appid int references games,
  position int not null default 0,
  primary key (list_id, appid)
);

create table list_likes (
  user_id uuid references profiles on delete cascade,
  list_id bigint references lists on delete cascade,
  primary key (user_id, list_id)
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
| `review_likes`, `list_likes` | ทุกคน | เฉพาะเจ้าของ |
| `comments` | ทุกคน | เพิ่มได้เมื่อ login, ลบได้เฉพาะเจ้าของ |
| `favorites` | ทุกคน | เฉพาะเจ้าของ |
| `user_games` | ทุกคน (ใช้แสดงในโปรไฟล์) | server เท่านั้น |
| `lists`, `list_items` | ลิสต์ public หรือของตัวเอง | เฉพาะเจ้าของลิสต์ |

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
- หน้าที่ต้อง login: เขียนรีวิว, like, คอมเมนต์, favorites, lists, settings (ถ้ายังไม่ login ให้พาไป `/signin`)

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
| 6 อา. | ⭐ UI Lists / กราฟคะแนน / responsive | ⭐ ข้อมูล Lists / Realtime |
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
- [ ] ดีไซน์ที่ยังไม่มี: Settings / Connect Steam, Edit profile, Create list, Forgot password, 404, empty state, หน้ามือถือ
- [ ] ตัวกรอง Platform ในหน้า Games: เอา PlayStation / Xbox / Switch ออก เพราะข้อมูลจาก Steam มีแค่ PC
- [ ] ช่อง Hours played: ดึงจาก Steam อัตโนมัติเมื่อเชื่อม Steam แล้ว
- [ ] ใช้ชื่อปุ่มเรียงรีวิวให้ตรงกัน ("Most loved" หรือ "Popular reviews")
- [ ] เครดิต "Data provided by Steam" ที่ footer
