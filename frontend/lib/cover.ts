// ปกปกติจาก Steam (library_600x900.jpg) จริงๆ ได้แค่ 300x450 ขยายใหญ่แล้วเบลอ
// ไฟล์ที่ลงท้าย _2x ได้ 600x900 คมกว่า 2 เท่า จึงเปลี่ยนไปใช้ไฟล์นั้น
// (ใช้คู่กับ <Image unoptimized> และ onError กลับไปใช้ปกปกติ ถ้าเกมไหนไม่มีไฟล์ _2x)
export function sharpCover(url: string) {
  return url.replace("library_600x900.jpg", "library_600x900_2x.jpg");
}

// ภาพแนวนอนขนาดใหญ่ของเกม (1920x620) ใช้เป็นพื้นหลังแถบใหญ่ด้านบนหน้าแรก
// header.jpg ได้แค่ 460x215 พอขยายเต็มจอเลยเบลอ
// (ถ้าเกมไหนไม่มีไฟล์นี้ ให้ใช้ onError กลับไปใช้ header_url)
export function heroImage(appid: number) {
  return `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/library_hero.jpg`;
}
