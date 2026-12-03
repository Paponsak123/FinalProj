import Image from "next/image";

// การ์ดรูปภาพด้านซ้ายของหน้า Sign in และ Sign up (ซ่อนบนจอเล็ก)
export function AuthHero({
  headline,
  description,
}: {
  headline: React.ReactNode;
  description: string;
}) {
  return (
    <div className="relative hidden h-[744px] overflow-hidden rounded-card lg:block">
      {/* รูปพื้นหลัง + เงาไล่สีด้านล่างให้อ่านตัวหนังสือได้ */}
      <Image
        src="/images/auth-hero.jpg"
        alt=""
        fill
        // แสดงเฉพาะจอ lg ขึ้นไป ในคอลัมน์กว้าง 640px (ให้ Next.js เลือกขนาดรูปให้พอดี)
        sizes="640px"
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-bg/50 to-bg" />

      {/* ป้ายด้านบน */}
      <p className="absolute top-10 left-10 flex items-center gap-2 text-[11px] font-semibold text-accent uppercase">
        <span className="size-1.5 rounded-full bg-accent" />
        For the love of the game
      </p>

      {/* ข้อความด้านล่าง */}
      <div className="absolute right-10 bottom-10 left-10">
        <h2 className="font-display text-5xl leading-[52px] font-bold tracking-tight">
          {headline}
        </h2>
        <p className="mt-4 max-w-[470px] text-base leading-[1.65] text-text-muted">
          {description}
        </p>

        <hr className="my-7 border-white/10" />

        {/* เกมเด่น (ตอนนี้ใส่ข้อมูลตายตัวไว้ก่อน) */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-semibold text-accent uppercase">
              In the spotlight
            </p>
            <p className="mt-1.5 font-display text-[21px]">
              Clair Obscur: Expedition 33
            </p>
            <p className="mt-2 text-xs text-text-subtle">
              2025 · RPG · 24.8k reviews
            </p>
          </div>
          <p className="text-sm font-semibold text-accent">★ 4.8</p>
        </div>
      </div>
    </div>
  );
}
