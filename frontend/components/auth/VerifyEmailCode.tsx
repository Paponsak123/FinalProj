"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import { authInputClass } from "@/components/auth/PasswordInput";
import { createClient } from "@/lib/supabase/client";

// ลอง login ซ้ำทุก 15 วินาที (ไม่ถี่กว่านี้ เพราะ Supabase จำกัดการ login ประมาณ 30 ครั้ง / 5 นาที)
const POLL_MS = 15_000;
// รอได้นานสุด 15 นาที แล้วเลิกลอง
const POLL_LIMIT_MS = 15 * 60_000;

// ขั้นที่ 2 ของ Sign up: รอยืนยันอีเมล ทำได้ 2 แบบ
// 1) กรอกรหัส OTP (template "Confirm signup" ใน Supabase ต้องใส่ {{ .Token }} ไว้)
// 2) กดลิงก์ในอีเมลจากเครื่องไหนก็ได้ หน้านี้ลอง login ด้วยรหัสผ่านที่เพิ่งสมัครซ้ำเรื่อยๆ
//    พออีเมลยืนยันแล้ว login ผ่าน ก็พาเข้าเว็บเองบนเครื่องที่สมัคร
export function VerifyEmailCode({
  email,
  password,
  onBack,
}: {
  email: string;
  password: string;
  onBack: () => void;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const checking = useRef(false); // กันยิงซ้อนกัน

  useEffect(() => {
    const supabase = createClient();
    const startedAt = Date.now();
    let done = false;
    let pausedUntil = 0; // โดน Supabase จำกัดจำนวนครั้ง (429) ให้หยุดลองไปพักหนึ่ง

    async function trySignIn() {
      if (done || checking.current) return;
      if (Date.now() - startedAt > POLL_LIMIT_MS) return;
      if (Date.now() < pausedUntil) return;
      checking.current = true;

      // ยังไม่ยืนยันอีเมล จะได้ error "email_not_confirmed" กลับมา ก็แค่รอรอบถัดไป
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      checking.current = false;

      if (error?.status === 429) {
        pausedUntil = Date.now() + 2 * 60_000;
      }

      if (!error && !done) {
        done = true;
        router.push("/");
        router.refresh();
      }
    }

    const timer = setInterval(trySignIn, POLL_MS);
    // กลับมาที่แท็บนี้ (เช่น เพิ่งกดยืนยันในมือถือเสร็จ) ให้ลองทันทีไม่ต้องรอ
    const onVisible = () => {
      if (document.visibilityState === "visible") trySignIn();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    return () => {
      done = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [email, password, router]);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const supabase = createClient();
      // รหัสถูก = ยืนยันอีเมลแล้วและได้ session (login) ทันที
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "email",
      });

      if (error) {
        setError(
          error.code === "otp_expired"
            ? "That code is wrong or has expired."
            : "Couldn't verify the code. Please try again.",
        );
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
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
      },
    });

    if (error) {
      setError(
        error.code === "over_email_send_rate_limit"
          ? "We've hit the email limit for now. Please try again later."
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
        We sent an email to <span className="text-text">{email}</span>. Enter
        the code below, or click the link in the email on any device. This
        page will sign you in once your email is confirmed.
      </p>

      <form onSubmit={handleVerify} className="mt-8 flex flex-col gap-6">
        <div>
          <label htmlFor="code" className="text-[13px] font-medium">
            Verification code
          </label>
          <input
            id="code"
            type="text"
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6,10}"
            maxLength={10}
            title="The number code from your email"
            placeholder="123456"
            value={code}
            // รับเฉพาะตัวเลข (เผื่อผู้ใช้ copy มาพร้อมช่องว่าง)
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className={`mt-2.5 ${authInputClass} text-center font-display text-2xl tracking-[0.4em]`}
          />
        </div>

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
