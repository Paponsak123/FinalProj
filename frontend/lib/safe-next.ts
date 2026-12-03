// ค่า ?next= มาจาก URL ใครก็แก้ได้ รับเฉพาะ path ในเว็บเรา (ขึ้นต้น / แต่ไม่ใช่ // หรือ /\)
// กันไม่ให้ลิงก์ปลอมพาผู้ใช้ไปเว็บอื่นหลัง login
export function safeNext(next: string | null | undefined, fallback = "/") {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}
