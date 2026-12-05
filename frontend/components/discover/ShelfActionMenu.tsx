"use client";

import { useState, useRef, useEffect } from "react";
import { MoreHorizontal, Link2, Check } from "lucide-react";

export function ShelfActionMenu({ username }: { username: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const cleanUsername = username.replace(/^@/, "");

  // ปิดเมนูเมื่อคลิกพื้นที่อื่นนอกกล่อง
  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/players/${cleanUsername}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 1000);
    } catch {
      window.prompt("Copy profile link:", url);
      setOpen(false);
    }
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Shelf options"
        aria-expanded={open}
        className="flex h-8 w-8 items-center justify-center rounded-[6px] text-zinc-400 transition hover:bg-white/5 hover:text-stone-100"
      >
        <MoreHorizontal className="size-5" />
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-[8px] border border-gray-800 bg-zinc-900 py-1 shadow-xl">
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-medium text-stone-100 transition hover:bg-zinc-800"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-lime-300" />
                <span className="text-lime-300">Copied profile link!</span>
              </>
            ) : (
              <>
                <Link2 className="size-3.5 text-zinc-400" />
                <span>Copy profile link</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}