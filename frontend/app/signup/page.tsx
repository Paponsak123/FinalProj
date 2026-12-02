"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { AuthHero } from "@/components/auth/AuthHero";
import { createClient } from "@/lib/supabase/client";

export default function SignUpPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // กันไม่ให้หน้าเว็บโหลดใหม่
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      // ส่ง username ไปด้วย trigger ใน database จะเอาไปสร้าง profile ให้
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username } },
      });

      if (error) {
        setError(error.message);
      } else {
        router.push("/");
        router.refresh();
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
            Great games.
            <br />
            Your story starts here.
          </>
        }
        description="Turn your play history into a journal of reviews, favorites, and recommendations."
      />

      {/* ฟอร์มด้านขวา */}
      <div className="flex items-center justify-center">
        <div className="w-full max-w-[432px]">
          <p className="text-[11px] font-semibold text-accent uppercase">
            Your next chapter
          </p>
          <h1 className="mt-3 font-display text-[40px] leading-tight font-bold">
            Make it your story.
          </h1>
          <p className="mt-3 text-base leading-[1.65] text-text-muted">
            Create an account. Keep the games that stay with you in one place.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
            {/* Username: a-z, 0-9, _ ยาว 3–20 ตัว (ตรงกับกฎใน database) */}
            <div>
              <label htmlFor="username" className="text-[13px] font-medium">
                Username
              </label>
              <input
                id="username"
                type="text"
                required
                pattern="[a-z0-9_]{3,20}"
                title="3–20 characters: lowercase letters, numbers or _"
                placeholder="Choose your player name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-2.5 h-[52px] w-full rounded-sm border border-border bg-surface px-4 text-[15px] outline-none placeholder:text-text-subtle focus:border-accent"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="text-[13px] font-medium">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2.5 h-[52px] w-full rounded-sm border border-border bg-surface px-4 text-[15px] outline-none placeholder:text-text-subtle focus:border-accent"
              />
            </div>

            {/* Password: อย่างน้อย 8 ตัว */}
            <div>
              <label htmlFor="password" className="text-[13px] font-medium">
                Password
              </label>
              <div className="relative mt-2.5">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-[52px] w-full rounded-sm border border-border bg-surface pr-12 pl-4 text-[15px] outline-none placeholder:text-text-subtle focus:border-accent"
                />
                {/* ปุ่มแสดง/ซ่อนรหัสผ่าน */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-4 -translate-y-1/2 text-text-muted hover:text-text"
                >
                  {showPassword ? (
                    <EyeOff className="size-[18px]" />
                  ) : (
                    <Eye className="size-[18px]" />
                  )}
                </button>
              </div>
              <p className="mt-2.5 text-xs text-text-subtle">
                Use at least 8 characters.
              </p>
            </div>

            <p className="text-xs text-text-muted">
              By creating an account, you agree to our{" "}
              <Link href="/terms" className="text-text underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-text underline">
                Privacy Policy
              </Link>
              .
            </p>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="flex h-[52px] items-center justify-center gap-2 rounded-sm bg-accent text-sm font-semibold text-on-accent hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Creating account…" : "Create account"}
              <ArrowRight className="size-[17px]" />
            </button>
          </form>

          <p className="mt-8 text-center text-[13px] text-text-muted">
            Already have an account?{" "}
            <Link
              href="/signin"
              className="font-semibold text-accent hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
