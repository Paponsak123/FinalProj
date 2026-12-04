"use strict";

// middleware: ต้อง login ก่อนถึงจะเรียก route นี้ได้
// frontend ส่ง token ของ Supabase มาใน header:  Authorization: Bearer <token>
// เราถาม Supabase ว่า token นี้เป็นของใคร ถ้าใช้ได้จะได้ req.user = { id }
async function requireLogin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "กรุณา login ก่อน" });
  }

  try {
    const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: process.env.SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return res.status(401).json({ error: "session หมดอายุ กรุณา login ใหม่" });
    }

    const user = await response.json();
    req.user = { id: user.id };
    return next();
  } catch (error) {
    console.error("Check login error:", error);
    return res.status(500).json({ error: "ตรวจสอบการ login ไม่สำเร็จ" });
  }
}

module.exports = { requireLogin };
