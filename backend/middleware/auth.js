"use strict";

async function fetchSupabaseUser(token) {
  const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: process.env.SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) return null;
  return response.json();
}

// middleware: ต้อง login ก่อนถึงจะเรียก route นี้ได้
async function requireLogin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "กรุณา login ก่อน" });
  }

  try {
    const user = await fetchSupabaseUser(token);
    if (!user) {
      return res.status(401).json({ error: "session หมดอายุ กรุณา login ใหม่" });
    }

    req.user = { id: user.id };
    return next();
  } catch (error) {
    console.error("Check login error:", error);
    return res.status(500).json({ error: "ตรวจสอบการ login ไม่สำเร็จ" });
  }
}

// middleware: ถ้าส่ง token มาก็ระบุตัวตนให้ แต่ถ้าไม่ส่งก็ผ่านได้ (ใช้กับหน้าโปรไฟล์สาธารณะ)
async function optionalLogin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next();

  try {
    const user = await fetchSupabaseUser(token);
    if (user) {
      req.user = { id: user.id };
    }
  } catch {
    // ข้าม error เพื่อให้คนทั่วไปยังเปิดดูโปรไฟล์ได้
  }
  return next();
}

module.exports = { requireLogin, optionalLogin };