import Link from "next/link";
import { Asterisk } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { NavLinks } from "./NavLinks";
import { NavSearch } from "./NavSearch";
import { UserMenu, type NavUser } from "./UserMenu";

async function getCurrentUser(): Promise<NavUser | null> {
  // ยังไม่ได้ใส่ค่า Supabase ใน .env.local ให้ถือว่ายังไม่ login
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, display_name, avatar_url")
    .eq("id", user.id)
    .single();
  if (!profile) return null;

  return {
    username: profile.username,
    displayName: profile.display_name ?? profile.username,
    avatarUrl: profile.avatar_url,
  };
}

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-12 px-5 pt-4 md:h-[88px] md:flex-nowrap md:px-[72px] md:pt-0">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2"
          aria-label="Afterplay home"
        >
          <span className="grid size-[31px] place-items-center">
            <Asterisk className="size-5 text-accent" strokeWidth={2.5} />
          </span>
          <span className="font-display text-[28px] leading-9 font-bold tracking-tight">
            afterplay
          </span>
        </Link>

        <NavLinks username={user?.username ?? null} />

        <div className="ml-auto flex items-center gap-4">
          <NavSearch signedIn={user !== null} />
          {user ? (
            <UserMenu user={user} />
          ) : (
            <Link
              href="/signin"
              className="inline-flex h-[38px] items-center rounded-sm bg-accent px-4 text-sm font-semibold text-on-accent transition-opacity hover:opacity-90"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
