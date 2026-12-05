-- Afterplay schema
-- วิธีใช้: Supabase Dashboard → SQL Editor → วางทั้งไฟล์ → Run (รันครั้งเดียวบนโปรเจกต์ใหม่)

-- =========================================================
-- Extensions
-- =========================================================
create extension if not exists pg_trgm with schema extensions;  -- ค้นชื่อเกมแบบ ilike ให้เร็ว

-- =========================================================
-- Tables
-- =========================================================

-- โปรไฟล์ผู้ใช้ (1 แถวต่อ 1 บัญชีใน auth.users สร้างอัตโนมัติด้วย trigger ด้านล่าง)
create table public.profiles (
  id              uuid primary key references auth.users on delete cascade,
  username        text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name    text check (char_length(display_name) <= 40),
  avatar_url      text,
  banner_url      text,
  bio             text check (char_length(bio) <= 160),
  steam_id        text unique,          -- ตั้งค่าโดย server เท่านั้น
  steam_synced_at timestamptz,          -- ตั้งค่าโดย server เท่านั้น
  created_at      timestamptz not null default now()
);

-- เกม (seed จาก Steam ด้วย backend/scripts/seed-games.mjs)
create table public.games (
  appid             int primary key,     -- Steam App ID
  name              text not null,
  short_description text,
  header_url        text,                -- รูปแนวนอน
  cover_url         text,                -- รูปแนวตั้ง library_600x900
  genres            text[] not null default '{}',
  release_year      int,
  developer         text,
  publisher         text,
  created_at        timestamptz not null default now()
);

create table public.reviews (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references public.profiles on delete cascade,
  appid        int  not null references public.games on delete cascade,
  rating       smallint not null check (rating between 1 and 5),
  body         text not null check (char_length(body) between 1 and 5000),
  hours_played numeric(7,1) check (hours_played >= 0),
  is_spoiler   boolean not null default false,
  is_verified  boolean not null default false,  -- trigger ตั้งให้จากข้อมูล Steam ผู้ใช้ส่งมาเองไม่ได้
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, appid)                         -- 1 คนรีวิว 1 เกมได้ครั้งเดียว
);

create table public.review_likes (
  user_id    uuid   references public.profiles on delete cascade,
  review_id  bigint references public.reviews  on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, review_id)
);

create table public.comments (
  id         bigint generated always as identity primary key,
  review_id  bigint not null references public.reviews  on delete cascade,
  user_id    uuid   not null references public.profiles on delete cascade,
  body       text   not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.comment_likes (
  user_id    uuid   references public.profiles on delete cascade,
  comment_id bigint references public.comments on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, comment_id)
);

-- Top 5 favorites (ช่อง 1–5)
create table public.favorites (
  user_id  uuid references public.profiles on delete cascade,
  appid    int  not null references public.games on delete cascade,
  position smallint not null check (position between 1 and 5),
  primary key (user_id, position),
  unique (user_id, appid)
);

-- ⭐ เกมจาก Steam ของผู้ใช้ (server เขียนด้วย service role เท่านั้น)
-- appid ไม่ผูก FK กับ games เพราะผู้ใช้อาจมีเกมที่เราไม่ได้ seed ไว้
create table public.user_games (
  user_id          uuid references public.profiles on delete cascade,
  appid            int  not null,
  name             text,
  playtime_minutes int  not null default 0,
  playtime_2weeks  int  not null default 0,
  last_played_at   timestamptz,
  primary key (user_id, appid)
);

create table if not exists public.follows (
  follower_id  uuid references public.profiles on delete cascade,
  following_id uuid references public.profiles on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

grant select on public.follows to anon, authenticated;
grant insert, delete on public.follows to authenticated;

alter table public.follows enable row level security;

create policy "follows are public" on public.follows
  for select to anon, authenticated using (true);
create policy "users follow others" on public.follows
  for insert to authenticated with check ((select auth.uid()) = follower_id);
create policy "users unfollow others" on public.follows
  for delete to authenticated using ((select auth.uid()) = follower_id);


-- =========================================================
-- Indexes
-- =========================================================
create index games_name_trgm_idx   on public.games using gin (name extensions.gin_trgm_ops);
create index games_genres_idx      on public.games using gin (genres);
create index reviews_appid_idx     on public.reviews (appid);
create index reviews_created_idx   on public.reviews (created_at desc);
create index review_likes_review_idx  on public.review_likes (review_id);
create index comments_review_idx      on public.comments (review_id, created_at);
create index comment_likes_comment_idx on public.comment_likes (comment_id);
create index user_games_appid_idx  on public.user_games (appid) where playtime_2weeks > 0;

-- =========================================================
-- Triggers
-- =========================================================

-- สร้าง profile อัตโนมัติตอนสมัคร (ฝั่งเว็บส่ง username มาใน options.data)
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(new.raw_user_meta_data ->> 'username'),
    new.raw_user_meta_data ->> 'username'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- อัปเดต updated_at ทุกครั้งที่แก้แถว
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger reviews_updated_at  before update on public.reviews
  for each row execute function public.set_updated_at();
create trigger comments_updated_at before update on public.comments
  for each row execute function public.set_updated_at();

-- ✓ Verified playtime: ถ้ามีเกมนี้ใน user_games ให้ติดป้ายและใช้ชั่วโมงจาก Steam
-- (หลัง sync Steam ใหม่ ให้ server รัน update reviews set updated_at = now() where user_id = ...
--  เพื่อให้ trigger คำนวณรีวิวเก่าใหม่)
create function public.set_review_verification()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  minutes int;
begin
  select ug.playtime_minutes into minutes
  from public.user_games ug
  where ug.user_id = new.user_id and ug.appid = new.appid;

  if coalesce(minutes, 0) > 0 then
    new.is_verified  := true;
    new.hours_played := round(minutes / 60.0, 1);
  else
    new.is_verified  := false;
  end if;
  return new;
end;
$$;

create trigger reviews_verification before insert or update on public.reviews
  for each row execute function public.set_review_verification();

-- =========================================================
-- Views (ใช้สิทธิ์ของคนที่ query ไม่ข้าม RLS)
-- =========================================================

-- เกม + คะแนนเฉลี่ย + จำนวนรีวิว + จำนวนคนเล่นช่วง 2 สัปดาห์
-- ใช้กับหน้า Games (กรอง/เรียง), Discover และ sidebar เกมที่มีคนพูดถึงเยอะ
create view public.games_with_stats
with (security_invoker = on) as
select
  g.*,
  coalesce(r.review_count, 0)       as review_count,
  r.avg_rating,
  coalesce(r.reviews_this_month, 0) as reviews_this_month,
  coalesce(p.recent_players, 0)     as recent_players
from public.games g
left join (
  select
    appid,
    count(*)                    as review_count,
    round(avg(rating), 1)       as avg_rating,
    count(*) filter (where created_at >= date_trunc('month', now())) as reviews_this_month
  from public.reviews
  group by appid
) r on r.appid = g.appid
left join (
  select appid, count(*) as recent_players
  from public.user_games
  where playtime_2weeks > 0
  group by appid
) p on p.appid = g.appid;

-- รีวิว + ยอด like + ยอดคอมเมนต์ (เรียง "Most loved" ด้วย like_count ได้)
create view public.reviews_with_counts
with (security_invoker = on) as
select
  r.*,
  (select count(*) from public.review_likes l where l.review_id = r.id) as like_count,
  (select count(*) from public.comments c     where c.review_id = r.id) as comment_count
from public.reviews r;

-- =========================================================
-- Data API grants
-- ตั้งแต่ 30 ต.ค. 2026 Supabase ไม่ให้สิทธิ์ตารางใหม่อัตโนมัติแล้ว ต้อง grant เอง
-- (grant = เข้าถึงตารางได้ไหม, RLS ด้านล่าง = เห็น/แก้แถวไหนได้)
-- =========================================================

-- อ่าน: ทุกคน (หน้า Discover เปิดได้โดยไม่ login)
grant select on
  public.profiles, public.games, public.reviews, public.review_likes,
  public.comments, public.comment_likes, public.favorites, public.user_games,
  public.games_with_stats, public.reviews_with_counts
to anon, authenticated;

-- เขียน: เฉพาะคนที่ login (RLS จำกัดให้แก้ได้แค่ของตัวเอง)
grant insert, update, delete on
  public.reviews, public.comments, public.favorites
to authenticated;
grant insert, delete on public.review_likes, public.comment_likes to authenticated;
grant usage on all sequences in schema public to authenticated;

-- server (script seed, Steam sync) ใช้ secret key = role service_role
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- =========================================================
-- Row Level Security
-- =========================================================
alter table public.profiles      enable row level security;
alter table public.games         enable row level security;
alter table public.reviews       enable row level security;
alter table public.review_likes  enable row level security;
alter table public.comments      enable row level security;
alter table public.comment_likes enable row level security;
alter table public.favorites     enable row level security;
alter table public.user_games    enable row level security;

-- อ่านได้ทุกคน (หน้า Discover เปิดได้โดยไม่ login)
create policy "profiles are public"      on public.profiles      for select to anon, authenticated using (true);
create policy "games are public"         on public.games         for select to anon, authenticated using (true);
create policy "reviews are public"       on public.reviews       for select to anon, authenticated using (true);
create policy "review likes are public"  on public.review_likes  for select to anon, authenticated using (true);
create policy "comments are public"      on public.comments      for select to anon, authenticated using (true);
create policy "comment likes are public" on public.comment_likes for select to anon, authenticated using (true);
create policy "favorites are public"     on public.favorites     for select to anon, authenticated using (true);
create policy "user games are public"    on public.user_games    for select to anon, authenticated using (true);

-- profiles: แก้ได้เฉพาะของตัวเอง และแก้ได้แค่บางคอลัมน์ (steam_id, username แก้เองไม่ได้)
create policy "users update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke update on public.profiles from anon, authenticated;  -- เผื่อโปรเจกต์ที่ยังให้สิทธิ์อัตโนมัติ
grant  update (display_name, bio, avatar_url, banner_url) on public.profiles to authenticated;

-- reviews
create policy "users create own reviews" on public.reviews
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "users update own reviews" on public.reviews
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "users delete own reviews" on public.reviews
  for delete to authenticated using ((select auth.uid()) = user_id);

-- review_likes
create policy "users like reviews" on public.review_likes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "users unlike reviews" on public.review_likes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- comments
create policy "users create own comments" on public.comments
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "users update own comments" on public.comments
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "users delete own comments" on public.comments
  for delete to authenticated using ((select auth.uid()) = user_id);

-- comment_likes
create policy "users like comments" on public.comment_likes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "users unlike comments" on public.comment_likes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- favorites
create policy "users add own favorites" on public.favorites
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "users update own favorites" on public.favorites
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "users remove own favorites" on public.favorites
  for delete to authenticated using ((select auth.uid()) = user_id);

-- games, user_games: ไม่มี policy สำหรับเขียน → เขียนได้เฉพาะ service role (script seed, Steam sync)

-- =========================================================
-- ⭐ Stretch: อัปโหลด avatar / banner
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- เก็บไฟล์ที่ {user_id}/avatar.webp, {user_id}/banner.webp → ใส่ได้เฉพาะโฟลเดอร์ของตัวเอง
create policy "avatar files are readable" on storage.objects
  for select to anon, authenticated using (bucket_id = 'avatars');
create policy "users upload own avatar files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "users replace own avatar files" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "users delete own avatar files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- =========================================================
-- ⭐ Stretch: Realtime (คอมเมนต์ใหม่ / ยอด like อัปเดตทันที)
-- =========================================================
alter publication supabase_realtime add table public.comments, public.review_likes, public.comment_likes;
