"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import { OtpInput } from "@/components/auth/OtpInput";
import { createClient } from "@/lib/supabase/client";

// ขั้นที่ 2 ของ Sign up: กรอกรหัสที่ส่งไปทางอีเมล
// (template "Confirm signup" ใน Supabase ต้องมี {{ .Token }})
export function VerifySignupCode({
  email,
  onBack,
}: {
  email: string;
  onBack: () => void;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const supabase = createClient();
      // รหัสถูก = ยืนยันอีเมลแล้ว และ login ให้ทันที
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "email",
      });

      if (error) {
        setError("That code is wrong or has expired.");
        setLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setNotice("");
    setResending(true);

    const supabase = createClient();
    const { error } = await supabase.auth.resend({ type: "signup", email });

    if (error) {
      setError(
        error.status === 429
          ? "Please wait a moment before asking for another code."
          : "Couldn't send a new code. Please try again.",
      );
    } else {
      setNotice("We sent you a new code.");
    }
    setResending(false);
  }

  return (
    <div>
      <MailCheck className="size-10 text-accent" />
      <h1 className="mt-6 font-display text-[40px] leading-tight font-bold">
        Check your email.
      </h1>
      <p className="mt-3 text-base leading-[1.65] text-text-muted">
        We sent a verification code to{" "}
        <span className="text-text">{email}</span>. Enter it below to finish
        creating your account.
      </p>

      <form onSubmit={handleVerify} className="mt-8 flex flex-col gap-6">
        <OtpInput value={code} onChange={setCode} />

        {error && <p className="text-sm text-red-400">{error}</p>}
        {notice && <p className="text-sm text-accent">{notice}</p>}

        <button
          type="submit"
          disabled={loading}
          className="flex h-[52px] items-center justify-center gap-2 rounded-sm bg-accent text-sm font-semibold text-on-accent hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Verifying…" : "Verify and continue"}
          <ArrowRight className="size-[17px]" />
        </button>
      </form>

      <div className="mt-8 flex items-center justify-between text-[13px]">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-text-muted hover:text-text"
        >
          <ArrowLeft className="size-4" />
          Change email
        </button>
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="font-semibold text-accent hover:underline disabled:opacity-60"
        >
          {resending ? "Sending…" : "Resend code"}
        </button>
      </div>
    </div>
  );
}
