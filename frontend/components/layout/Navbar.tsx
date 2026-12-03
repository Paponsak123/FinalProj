"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Asterisk, Search } from "lucide-react";
import { UserMenu } from "@/components/layout/UserMenu";
import type { CurrentUser } from "@/lib/auth";

// user = คนที่ login อยู่ (null = ยังไม่ login) ส่งมาจาก layout ฝั่ง server
export function Navbar({ user }: { user: CurrentUser | null }) {
  // path ของหน้าที่เปิดอยู่ เช่น "/games" ใช้เช็กว่าเมนูไหนต้องไฮไลต์
  const pathname = usePathname();

  // เมนูทั้งหมดใน Navbar (ยังไม่ login กดแล้ว proxy.ts จะพาไปหน้า Sign in เอง)
  // Players ใน Figma พาไปหน้า Profile จึงลิงก์ไปโปรไฟล์ตัวเอง
  const links = [
    { label: "Discover", href: "/" },
    { label: "Games", href: "/games" },
    { label: "Reviews", href: "/reviews" },
    { label: "Players", href: user ? `/u/${user.username}` : "/signin" },
  ];

  return (
    <header className="border-b border-border bg-bg">
      <div className="mx-auto flex h-[88px] max-w-[1440px] items-center gap-12 px-5 md:px-[72px]">
        {/* โลโก้ */}
        <Link href="/" className="flex items-center gap-2">
          <Asterisk className="size-5 text-accent" />
          <span className="font-display text-[28px] font-bold">afterplay</span>
        </Link>

        {/* เมนู (ซ่อนบนจอมือถือ) */}
        <nav className="hidden h-full gap-7 md:flex">
          {links.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  isActive
                    ? "flex items-center border-b-[3px] border-accent pt-[3px] text-[13px] font-semibold text-text"
                    : "flex items-center text-[13px] font-medium text-text-muted hover:text-text"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* ด้านขวา: ช่องค้นหา + ปุ่ม Sign in หรือ avatar */}
        <div className="ml-auto flex items-center gap-4">
          {/* กด Enter แล้วไปที่ /games?q=คำที่พิมพ์ */}
          <form
            action="/games"
            className="hidden h-[38px] w-[195px] items-center gap-2.5 rounded-sm bg-surface px-3 md:flex"
          >
            <Search className="size-4 text-text-subtle" />
            <input
              type="search"
              name="q"
              placeholder="Find a game…"
              className="w-full bg-transparent text-xs outline-none placeholder:text-text-subtle"
            />
          </form>

          {user ? (
            <UserMenu user={user} />
          ) : (
            <Link
              href="/signin"
              className="flex h-[38px] items-center whitespace-nowrap rounded-sm bg-accent px-4 text-sm font-semibold text-on-accent hover:opacity-90"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
