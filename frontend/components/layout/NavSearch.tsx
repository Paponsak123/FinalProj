"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function NavSearch({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!signedIn) {
      router.push("/signin");
      return;
    }
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/games?q=${encodeURIComponent(q)}` : "/games");
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="hidden h-[38px] w-[195px] items-center gap-2.5 rounded-sm bg-surface px-3 focus-within:ring-1 focus-within:ring-border sm:flex"
    >
      <Search className="size-4 shrink-0 text-text-subtle" aria-hidden />
      <input
        type="search"
        name="q"
        placeholder="Find a game…"
        aria-label="Find a game"
        className="w-full bg-transparent text-xs text-text outline-none placeholder:text-text-subtle"
      />
    </form>
  );
}
