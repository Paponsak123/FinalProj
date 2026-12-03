"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// สไตล์ช่องกรอกของหน้า auth ทุกหน้า
export const authInputClass =
  "h-[52px] w-full rounded-sm border border-border bg-surface px-4 text-[15px] outline-none placeholder:text-text-subtle focus:border-accent";

// ช่องรหัสผ่านที่มีปุ่มแสดง/ซ่อน (ใช้ใน Sign in, Sign up, Reset password)
export function PasswordInput(props: React.ComponentProps<"input">) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={show ? "text" : "password"}
        className={`${authInputClass} pr-12`}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute top-1/2 right-4 -translate-y-1/2 text-text-muted hover:text-text"
      >
        {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
      </button>
    </div>
  );
}
