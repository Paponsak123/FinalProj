"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthHero } from "@/components/auth/AuthHero";
import { PasswordInput, authInputClass } from "@/components/auth/PasswordInput";
import { VerifyEmailCode } from "@/components/auth/VerifyEmailCode";
import { createClient } from "@/lib/supabase/client";

export default function SignUpPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // ขั้นที่ 2: Supabase ส่งรหัส OTP ไปที่อีเมลแล้ว ให้กรอกรหัส
  const [needsCode, setNeedsCode] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // กันไม่ให้หน้าเว็บโหลดใหม่
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      // เช็กก่อนว่า username ซ้ำไหม (ตาราง profiles ทุกคนอ่านได้)
      // ใน database เก็บเป็นตัวเล็ก จึงต้องเทียบแบบตัวเล็ก (Bob กับ bob ถือว่าซ้ำ)
      const { data: taken } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", username.toLowerCase())
        .maybeSingle();
      if (taken) {
        setError("That username is already taken.");
        setLoading(false);
        return;
      }

      // ส่ง username ตามที่พิมพ์ไป trigger ใน database จะเก็บ
      // username เป็นตัวเล็ก (ใช้ใน URL) และ display_name ตามที่พิมพ์ (ใช้แสดงชื่อ)
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { username },
          // ถ้าอีเมลมีลิงก์ยืนยัน กดแล้วกลับมาที่ /auth/callback เพื่อ login ให้เลย
          // (ต้องมี http://localhost:3000/** ใน Redirect URLs ของ Supabase)
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
        },
      });

      if (error) {
        setError(signUpErrorMessage(error.code, error.message));
        setLoading(false);
        return;
      }

      // อีเมลนี้มีบัญชีที่ยืนยันแล้ว: Supabase ไม่ส่ง error (กันคนเดาว่าอีเมลไหนมีบัญชี)
      // และไม่ส่งเมล แต่คืน user ที่ identities ว่างมาแทน
      if (data.user && data.user.identities?.length === 0) {
        setError("An account with this email already exists. Try signing in.");
        setLoading(false);
        return;
      }

      if (!data.session) {
        // ยังไม่ได้ session = ต้องยืนยันอีเมลด้วยรหัส OTP ก่อน
        setNeedsCode(true);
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
          {needsCode ? (
            <VerifyEmailCode
              email={email}
              password={password}
              onBack={() => setNeedsCode(false)}
            />
          ) : (
            <>
              <p className="text-[11px] font-semibold text-accent uppercase">
                Your next chapter
              </p>
              <h1 className="mt-3 font-display text-[40px] leading-tight font-bold">
                Make it your story.
              </h1>
              <p className="mt-3 text-base leading-[1.65] text-text-muted">
                Create an account. Keep the games that stay with you in one
                place.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
                {/* Username: ตัวอักษร ตัวเลข _ ยาว 3–20 ตัว (ตัวใหญ่ได้ database แปลงเป็นตัวเล็กให้) */}
                <div>
                  <label htmlFor="username" className="text-[13px] font-medium">
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    required
                    autoComplete="username"
                    pattern="[A-Za-z0-9_]{3,20}"
                    title="3–20 characters: letters, numbers or _"
                    placeholder="Choose your player name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`mt-2.5 ${authInputClass}`}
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
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`mt-2.5 ${authInputClass}`}
                  />
                </div>

                {/* Password: อย่างน้อย 8 ตัว */}
                <div>
                  <label htmlFor="password" className="text-[13px] font-medium">
                    Password
                  </label>
                  <div className="mt-2.5">
                    <PasswordInput
                      id="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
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
            </>
          )}
        </div>
      </div>
    </main>
  );
}

// แปลง error จาก Supabase เป็นข้อความที่ผู้ใช้อ่านเข้าใจ
function signUpErrorMessage(code: string | undefined, message: string) {
  switch (code) {
    case "user_already_exists":
    case "email_exists":
      return "An account with this email already exists.";
    case "weak_password":
      return "Please choose a stronger password.";
    case "over_email_send_rate_limit":
      return "Too many sign-up emails. Please wait a minute and try again.";
    case "unexpected_failure":
      // trigger สร้าง profile ไม่ผ่าน (เช่น username ซ้ำพร้อมกัน)
      return "Couldn't create your profile. Try a different username.";
    default:
      return message;
  }
}
