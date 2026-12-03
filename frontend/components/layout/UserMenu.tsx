"use client";

import { useRouter } from "next/navigation";
import { LogOut, Settings, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import type { CurrentUser } from "@/lib/auth";

// avatar มุมขวาของ Navbar ตอน login แล้ว กดแล้วมีเมนู Profile, Settings, Sign out
export function UserMenu({ user }: { user: CurrentUser }) {
  const router = useRouter();
  const name = user.displayName || user.username;

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh(); // ให้ Navbar (server) อ่าน session ใหม่
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        // ล็อกขนาดเป็นวงกลม 38px ไม่ให้ flex ของ Navbar บีบหรือยืด
        className="size-[38px] shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Avatar className="size-[38px]">
          {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
          {/* ไม่มีรูปให้ใช้อักษรตัวแรกของชื่อ */}
          <AvatarFallback className="bg-accent-soft text-sm font-semibold text-accent uppercase">
            {name.charAt(0)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-52">
        {/* Base UI บังคับให้ Label อยู่ใน Group */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-1.5 py-1.5">
            <p className="truncate text-sm font-semibold text-text">{name}</p>
            <p className="truncate text-xs font-normal text-text-muted">
              @{user.username}
            </p>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push(`/u/${user.username}`)}>
          <User />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/settings")}>
          <Settings />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
