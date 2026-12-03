"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AuthHero } from "@/components/auth/AuthHero";
import { OtpInput } from "@/components/auth/OtpInput";
import { PasswordInput, authInputClass } from "@/components/auth/PasswordInput";
import { createClient } from "@/lib/supabase/client";

// ลืมรหัสผ่าน (หน้าเดียว 2 ขั้น)
// 1) กรอกอีเมล → Supabase ส่งรหัส OTP ไปที่อีเมล
//    (template "Reset Password" ใน Supabase ต้องมี {{ .Token }})
// 2) กรอกรหัส + รหัสผ่านใหม่ → ตรวจรหัส (ได้ session) → ตั้งรหัสผ่านใหม่
export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  // ขอรหัส (ใช้ทั้งตอนกดส่งครั้งแรกและกด Resend code)
  async function sendCode() {
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      return error.status === 429
        ? "Please wait a moment before asking for another code."
        : "Something went wrong. Please try again.";
    }
    return null;
  }

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const message = await sendCode();
    if (message) {
      setError(message);
    } else {
      // ไปขั้นถัดไปเสมอ ไม่บอกว่าอีเมลนี้มีบัญชีหรือไม่
      setStep("code");
    }
    setLoading(false);
  }

  async function handleResend() {
    setError("");
    setNotice("");
    const message = await sendCode();
    if (message) setError(message);
    else setNotice("We sent you a new code.");
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      // ตรวจรหัส: ถ้าถูก Supabase จะ login ให้ชั่วคราวเพื่อเปลี่ยนรหัสผ่านได้
      const { error: otpError } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "recovery",
      });
      if (otpError) {
        setError("That code is wrong or has expired.");
        setLoading(false);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) {
        setError(
          updateError.code === "same_password"
            ? "Your new password must be different from the old one."
            : "Couldn't update your password. Please try again.",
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

  return (
    <main className="mx-auto grid w-full max-w-[1440px] flex-1 gap-26 px-5 py-8 md:px-[72px] lg:grid-cols-[640px_1fr]">
      <AuthHero
        headline={
          <>
            Lost the key?
            <br />
            Your story is safe.
          </>
        }
        description="We'll email you a code to set a new password and get back to your journal."
      />

      <div className="flex items-center justify-center">
        <div className="w-full max-w-[432px]">
          <p className="text-[11px] font-semibold text-accent uppercase">
            Reset password
          </p>

          {step === "email" ? (
            <>
              <h1 className="mt-3 font-display text-[40px] leading-tight font-bold">
                Forgot your password?
              </h1>
              <p className="mt-3 text-base text-text-muted">
                Enter your email and we&apos;ll send you a code.
              </p>

              <form
                onSubmit={handleSendCode}
                className="mt-8 flex flex-col gap-6"
              >
                <div>
                  <label htmlFor="email" className="text-[13px] font-medium">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`mt-2.5 ${authInputClass}`}
                  />
                </div>

                {error && <p className="text-sm text-red-400">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-[52px] items-center justify-center gap-2 rounded-sm bg-accent text-sm font-semibold text-on-accent hover:opacity-90 disabled:opacity-60"
                >
                  {loading ? "Sending…" : "Send code"}
                  <ArrowRight className="size-[17px]" />
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="mt-3 font-display text-[40px] leading-tight font-bold">
                Check your email.
              </h1>
              <p className="mt-3 text-base leading-[1.65] text-text-muted">
                If an account exists for{" "}
                <span className="text-text">{email}</span>, we sent it a code.
                Enter it with your new password.
              </p>

              <form onSubmit={handleReset} className="mt-8 flex flex-col gap-6">
                <OtpInput value={code} onChange={setCode} />

                <div>
                  <label htmlFor="password" className="text-[13px] font-medium">
                    New password
                  </label>
                  <div className="mt-2.5">
                    <PasswordInput
                      id="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="text-[13px] font-medium"
                  >
                    Confirm new password
                  </label>
                  <div className="mt-2.5">
                    <PasswordInput
                      id="confirm-password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Type it again"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>

                {error && <p className="text-sm text-red-400">{error}</p>}
                {notice && <p className="text-sm text-accent">{notice}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-[52px] items-center justify-center gap-2 rounded-sm bg-accent text-sm font-semibold text-on-accent hover:opacity-90 disabled:opacity-60"
                >
                  {loading ? "Saving…" : "Save new password"}
                  <ArrowRight className="size-[17px]" />
                </button>
              </form>

              <div className="mt-6 flex items-center justify-between text-[13px]">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setError("");
                    setNotice("");
                  }}
                  className="flex items-center gap-1.5 text-text-muted hover:text-text"
                >
                  <ArrowLeft className="size-4" />
                  Change email
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  className="font-semibold text-accent hover:underline"
                >
                  Resend code
                </button>
              </div>
            </>
          )}

          <Link
            href="/signin"
            className="mt-8 flex items-center justify-center gap-1.5 text-[13px] font-semibold text-accent hover:underline"
          >
            <ArrowLeft className="size-4" />
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
