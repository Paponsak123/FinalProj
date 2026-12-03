"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthHero } from "@/components/auth/AuthHero";
import { PasswordInput, authInputClass } from "@/components/auth/PasswordInput";
import { createClient } from "@/lib/supabase/client";
import { safeNext } from "@/lib/safe-next";

export default function SignInPage({ searchParams }: PageProps<"/signin">) {
  // ?next= มาจาก proxy.ts (หน้าที่จะไปก่อนโดนเด้งมา login)
  // ?error=link มาจาก /auth/callback (ลิงก์ในอีเมลหมดอายุ)
  const params = use(searchParams);
  const next = typeof params.next === "string" ? params.next : null;

  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    params.error === "link"
      ? "That link is invalid or has expired. Please try again."
      : params.error === "other-device-reset"
        ? "Open the reset link in the same browser where you asked for it."
        : "",
  );
  // ยืนยันอีเมลจากเครื่องอื่น (เช่น มือถือ) สำเร็จแล้ว
  const confirmedElsewhere = params.error === "confirmed-elsewhere";
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // กันไม่ให้หน้าเว็บโหลดใหม่
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(
          error.code === "email_not_confirmed"
            ? "Please confirm your email first. Check your inbox."
            : "Email or password is incorrect.",
        );
        setLoading(false);
        return;
      }

      // login เสร็จพากลับไปหน้าที่จะไป
      router.push(safeNext(next));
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
            The game ends.
            <br />
            The story stays.
          </>
        }
        description="Your reviews, your favorites, your next great discovery. Pick up right where you left off."
      />

      {/* ฟอร์มด้านขวา */}
      <div className="flex items-center justify-center">
        <div className="w-full max-w-[432px]">
          <p className="text-[11px] font-semibold text-accent uppercase">
            Back to your story
          </p>
          <h1 className="mt-3 font-display text-[40px] leading-tight font-bold">
            Welcome back.
          </h1>
          <p className="mt-3 text-base text-text-muted">
            Sign in to your Afterplay journal.
          </p>

          {confirmedElsewhere && (
            <p className="mt-6 rounded-sm border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-accent">
              Email confirmed! The device you signed up on will sign in by
              itself, or you can sign in here.
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
            {/* Email */}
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

            {/* Password */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-[13px] font-medium">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="mt-2.5">
                <PasswordInput
                  id="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="flex h-[52px] items-center justify-center gap-2 rounded-sm bg-accent text-sm font-semibold text-on-accent hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in"}
              <ArrowRight className="size-[17px]" />
            </button>
          </form>

          <p className="mt-8 text-center text-[13px] text-text-muted">
            New to Afterplay?{" "}
            <Link
              href="/signup"
              className="font-semibold text-accent hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
