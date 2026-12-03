"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import { AuthHero } from "@/components/auth/AuthHero";
import { authInputClass } from "@/components/auth/PasswordInput";
import { createClient } from "@/lib/supabase/client";

// ลืมรหัสผ่าน: ส่งลิงก์ไปที่อีเมล → /auth/callback → /reset-password
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });

      if (error?.code === "over_email_send_rate_limit") {
        setError("We've hit the email limit for now. Please try again later.");
      } else if (error) {
        setError("Something went wrong. Please try again.");
      } else {
        // แสดงข้อความเดียวกันเสมอ ไม่บอกว่าอีเมลนี้มีบัญชีหรือไม่
        setSent(true);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }

    setLoading(false);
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
        description="We'll send you a link to set a new password and get back to your journal."
      />

      <div className="flex items-center justify-center">
        <div className="w-full max-w-[432px]">
          {sent ? (
            <div>
              <MailCheck className="size-10 text-accent" />
              <h1 className="mt-6 font-display text-[40px] leading-tight font-bold">
                Check your email.
              </h1>
              <p className="mt-3 text-base leading-[1.65] text-text-muted">
                If an account exists for{" "}
                <span className="text-text">{email}</span>, you&apos;ll get a
                link to reset your password.
              </p>
            </div>
          ) : (
            <>
              <p className="text-[11px] font-semibold text-accent uppercase">
                Reset password
              </p>
              <h1 className="mt-3 font-display text-[40px] leading-tight font-bold">
                Forgot your password?
              </h1>
              <p className="mt-3 text-base text-text-muted">
                Enter your email and we&apos;ll send you a reset link.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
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
                  {loading ? "Sending…" : "Send reset link"}
                  <ArrowRight className="size-[17px]" />
                </button>
              </form>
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
