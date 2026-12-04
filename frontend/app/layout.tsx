import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Afterplay",
  description: "Review the games you've played on Steam.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // ดึงคนที่ login อยู่ เพื่อแสดงชื่อใน Navbar
  const user = await getCurrentUser();

  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${spaceGrotesk.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <Navbar userName={user ? (user.displayName ?? user.username) : null} />
        {children}
      </body>
    </html>
  );
}
