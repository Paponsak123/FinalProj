"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthHero } from "@/components/auth/AuthHero";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { createClient } from "@/lib/supabase/client";

// ตั้งรหัสผ่านใหม่ (เข้ามาจากลิงก์ในอีเมล /auth/callback ทำให้ login แล้ว)
// ต้อง login ถึงจะเข้าได้ proxy.ts กันไว้ให้แล้ว
export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setError(
          error.code === "same_password"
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
            New password.
            <br />
            Same story.
          </>
        }
        description="Choose a new password and pick up right where you left off."
      />

      <div className="flex items-center justify-center">
        <div className="w-full max-w-[432px]">
          <p className="text-[11px] font-semibold text-accent uppercase">
            Reset password
          </p>
          <h1 className="mt-3 font-display text-[40px] leading-tight font-bold">
            Set a new password.
          </h1>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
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
              <label htmlFor="confirm" className="text-[13px] font-medium">
                Confirm new password
              </label>
              <div className="mt-2.5">
                <PasswordInput
                  id="confirm"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Type it again"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="flex h-[52px] items-center justify-center gap-2 rounded-sm bg-accent text-sm font-semibold text-on-accent hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Saving…" : "Save new password"}
              <ArrowRight className="size-[17px]" />
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
