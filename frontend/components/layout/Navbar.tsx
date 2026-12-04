"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Asterisk, Search } from "lucide-react";

// userName = ชื่อของคนที่ login อยู่ (ยังไม่ login = null)
export function Navbar({ userName }: { userName: string | null }) {
  // path ของหน้าที่เปิดอยู่ เช่น "/games" ใช้เช็กว่าเมนูไหนต้องไฮไลต์
  const pathname = usePathname();

  // เมนูทั้งหมดใน Navbar (ยังไม่ login กดแล้ว proxy.ts จะพาไปหน้า Sign in เอง)
  // เมนูสุดท้ายคือหน้า Profile: login แล้วแสดงชื่อผู้ใช้แทนคำว่า Players
  const links = [
    { label: "Discover", href: "/" },
    { label: "Games", href: "/games" },
    { label: "Reviews", href: "/reviews" },
    { label: userName ?? "Players", href: "/players" },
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
            // ชื่อผู้ใช้: ตัวหนาและสีเขียว ให้เด่นกว่าเมนูอื่น
            const isUserName = link.href === "/players" && userName !== null;

            // ความหนาตัวอักษร: ชื่อผู้ใช้ = หนาสุด, เมนูที่เปิดอยู่ = หนา, อื่นๆ = ปกติ
            const weight = isUserName ? "font-bold" : isActive ? "font-semibold" : "font-medium";
            // สีตัวอักษร: ชื่อผู้ใช้ = เขียว, เมนูที่เปิดอยู่ = ขาว, อื่นๆ = เทา
            const color = isUserName
              ? "text-accent hover:opacity-80"
              : isActive
                ? "text-text"
                : "text-text-muted hover:text-text";

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex max-w-[160px] items-center text-[13px] ${weight} ${color} ${
                  isActive ? "border-b-[3px] border-accent pt-[3px]" : ""
                }`}
              >
                <span className="truncate">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* ด้านขวา: ช่องค้นหา (ตาม Figma ไม่มีปุ่ม Sign in / avatar)
            กด Enter แล้วไปที่ /games?q=คำที่พิมพ์ */}
        <form
          action="/games"
          className="ml-auto hidden h-[38px] w-[195px] items-center gap-2.5 rounded-sm bg-surface px-3 md:flex"
        >
          <Search className="size-4 text-text-subtle" />
          <input
            type="search"
            name="q"
            placeholder="Find a game…"
            className="w-full bg-transparent text-xs outline-none placeholder:text-text-subtle"
          />
        </form>
      </div>
    </header>
  );
}
