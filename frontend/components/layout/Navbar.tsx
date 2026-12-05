"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Asterisk, Menu, Search, X } from "lucide-react";

// userName = ชื่อของคนที่ login อยู่ (ยังไม่ login = null)
export function Navbar({ userName }: { userName: string | null }) {
  // path ของหน้าที่เปิดอยู่ เช่น "/games" ใช้เช็กว่าเมนูไหนต้องไฮไลต์
  const pathname = usePathname();
  // เมนู hamburger บนจอมือถือ เปิดอยู่ไหม
  const [open, setOpen] = useState(false);

  // เมนูทั้งหมดใน Navbar (ยังไม่ login กดแล้ว proxy.ts จะพาไปหน้า Sign in เอง)
  // เมนูสุดท้ายคือหน้า Profile: login แล้วแสดงชื่อผู้ใช้แทนคำว่า Players
  const links = [
    { label: "Discover", href: "/" },
    { label: "Games", href: "/games" },
    { label: "Reviews", href: "/reviews" },
    { label: userName ?? "Players", href: "/players" },
  ];

  // กด Esc ปิดเมนูมือถือ
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // สีและความหนาของแต่ละเมนู
  function linkStyle(href: string) {
    const isActive = pathname === href;
    // ชื่อผู้ใช้: ตัวหนาและสีเขียว ให้เด่นกว่าเมนูอื่น
    const isUserName = href === "/players" && userName !== null;

    // ความหนาตัวอักษร: ชื่อผู้ใช้ = หนาสุด, เมนูที่เปิดอยู่ = หนา, อื่นๆ = ปกติ
    const weight = isUserName ? "font-bold" : isActive ? "font-semibold" : "font-medium";
    // สีตัวอักษร: ชื่อผู้ใช้ = เขียว, เมนูที่เปิดอยู่ = ขาว, อื่นๆ = เทา
    const color = isUserName
      ? "text-accent hover:opacity-80"
      : isActive
        ? "text-text"
        : "text-text-muted hover:text-text";

    return { isActive, className: `${weight} ${color}` };
  }

  return (
    <header className="relative z-40 border-b border-border bg-bg">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-12 px-5 md:h-[88px] md:px-[72px]">
        {/* โลโก้ */}
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2">
          <Asterisk className="size-5 text-accent" />
          <span className="font-display text-2xl font-bold md:text-[28px]">afterplay</span>
        </Link>

        {/* เมนู (จอใหญ่) */}
        <nav className="hidden h-full gap-7 md:flex">
          {links.map((link) => {
            const { isActive, className } = linkStyle(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex max-w-[160px] items-center text-[13px] ${className} ${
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
        <SearchForm className="ml-auto hidden w-[195px] md:flex" />

        {/* ปุ่ม hamburger (จอมือถือ) */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto flex size-10 items-center justify-center rounded-sm text-text-muted hover:bg-surface hover:text-text md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* เมนูมือถือ: เลื่อนลงมาใต้ Navbar */}
      {open && (
        <>
          {/* พื้นหลังมืด กดแล้วปิดเมนู */}
          <div
            aria-hidden
            onClick={() => setOpen(false)}
            className="fixed inset-0 top-16 bg-black/50 md:hidden"
          />
          <div
            id="mobile-menu"
            className="absolute inset-x-0 top-full flex flex-col gap-2 border-b border-border bg-bg px-5 pt-3 pb-5 md:hidden"
          >
            <SearchForm className="flex w-full" onSubmit={() => setOpen(false)} />
            <nav className="flex flex-col">
              {links.map((link) => {
                const { isActive, className } = linkStyle(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 border-b border-border py-3.5 text-[15px] last:border-b-0 ${className}`}
                  >
                    {/* ขีดเขียวหน้าเมนูที่เปิดอยู่ (แทนขีดใต้แบบจอใหญ่) */}
                    <span
                      className={`h-4 w-[3px] shrink-0 rounded-full ${isActive ? "bg-accent" : "bg-transparent"}`}
                    />
                    <span className="truncate">{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </>
      )}
    </header>
  );
}

// ช่องค้นหาเกม: กด Enter แล้วไปที่ /games?q=คำที่พิมพ์
// className ต้องบอกเองว่าแสดงแบบไหน (flex / hidden md:flex)
function SearchForm({ className, onSubmit }: { className: string; onSubmit?: () => void }) {
  return (
    <form
      action="/games"
      onSubmit={onSubmit}
      className={`h-[38px] items-center gap-2.5 rounded-sm bg-surface px-3 ${className}`}
    >
      <Search className="size-4 shrink-0 text-text-subtle" />
      <input
        type="search"
        name="q"
        placeholder="Find a game…"
        // มือถือใช้ตัว 16px: ถ้าเล็กกว่านี้ iPhone จะซูมหน้าจอตอนแตะช่องค้นหา
        className="w-full bg-transparent text-base outline-none placeholder:text-text-subtle md:text-xs"
      />
    </form>
  );
}
