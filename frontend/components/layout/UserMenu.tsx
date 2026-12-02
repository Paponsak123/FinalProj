"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { LogOut, Settings, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";

export type NavUser = {
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

const itemClass =
  "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-[13px] text-text-muted outline-none select-none data-highlighted:bg-white/5 data-highlighted:text-text [&_svg]:size-4";

export function UserMenu({ user }: { user: NavUser }) {
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open user menu"
        className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Avatar className="size-[38px]">
          {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
          <AvatarFallback className="bg-accent-soft text-sm font-semibold text-accent uppercase">
            {user.displayName.charAt(0)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-56 rounded-card border border-border bg-surface p-1.5 ring-0"
      >
        <div className="px-2 py-2">
          <p className="truncate text-sm font-semibold text-text">
            {user.displayName}
          </p>
          <p className="truncate text-xs text-text-subtle">@{user.username}</p>
        </div>
        <DropdownMenuSeparator className="my-1 bg-border" />
        <MenuPrimitive.LinkItem
          closeOnClick
          className={itemClass}
          render={<Link href={`/u/${user.username}`} />}
        >
          <User /> Profile
        </MenuPrimitive.LinkItem>
        <MenuPrimitive.LinkItem
          closeOnClick
          className={itemClass}
          render={<Link href="/settings" />}
        >
          <Settings /> Settings
        </MenuPrimitive.LinkItem>
        <DropdownMenuSeparator className="my-1 bg-border" />
        <MenuPrimitive.Item className={itemClass} onClick={signOut}>
          <LogOut /> Sign out
        </MenuPrimitive.Item>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
