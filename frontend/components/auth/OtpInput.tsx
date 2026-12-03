"use client";

import { authInputClass } from "@/components/auth/PasswordInput";

// ช่องกรอกรหัส OTP ที่ Supabase ส่งไปทางอีเมล (ตัวเลข 6–10 หลัก แล้วแต่ตั้งค่าใน Supabase)
export function OtpInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor="otp" className="text-[13px] font-medium">
        Verification code
      </label>
      <input
        id="otp"
        type="text"
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6,10}"
        maxLength={10}
        title="The number code from your email"
        placeholder="123456"
        value={value}
        // รับเฉพาะตัวเลข (เผื่อ copy มาพร้อมช่องว่าง)
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        className={`mt-2.5 ${authInputClass} text-center font-display text-2xl tracking-[0.4em]`}
      />
    </div>
  );
}
