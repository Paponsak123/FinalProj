"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type Props = {
  // null = ยังไม่ login
  username: string | null;
};

export function NavLinks({ username }: Props) {
  const pathname = usePathname();
  const signedIn = username !== null;

  // ยังไม่ login: ทุกเมนูยกเว้น Discover พาไป /signin
  const items = [
    { label: "Discover", href: "/", active: pathname === "/" },
    {
      label: "Games",
      href: signedIn ? "/games" : "/signin",
      active: pathname.startsWith("/games"),
    },
    {
      label: "Reviews",
      href: signedIn ? "/reviews" : "/signin",
      active: pathname.startsWith("/reviews"),
    },
    {
      // ใน Figma เมนู Players พาไปหน้าโปรไฟล์ จึงลิงก์ไปโปรไฟล์ตัวเอง
      label: "Players",
      href: signedIn ? `/u/${username}` : "/signin",
      active: pathname.startsWith("/u/"),
    },
  ];

  return (
    <nav
      aria-label="Main"
      className="order-last -mx-5 w-[calc(100%+2.5rem)] overflow-x-auto px-5 md:order-none md:mx-0 md:w-auto md:px-0"
    >
      <ul className="flex gap-7">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "relative flex h-12 items-center text-[13px] whitespace-nowrap transition-colors md:h-[88px]",
                item.active
                  ? "font-semibold text-text"
                  : "font-medium text-text-muted hover:text-text",
              )}
            >
              {item.label}
              {item.active && (
                <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-accent" />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
