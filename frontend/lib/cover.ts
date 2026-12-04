// ปกปกติจาก Steam (library_600x900.jpg) จริงๆ ได้แค่ 300x450 ขยายใหญ่แล้วเบลอ
// ไฟล์ที่ลงท้าย _2x ได้ 600x900 คมกว่า 2 เท่า จึงเปลี่ยนไปใช้ไฟล์นั้น
// (ใช้คู่กับ <Image unoptimized> และ onError กลับไปใช้ปกปกติ ถ้าเกมไหนไม่มีไฟล์ _2x)
export function sharpCover(url: string) {
  return url.replace("library_600x900.jpg", "library_600x900_2x.jpg");
}
