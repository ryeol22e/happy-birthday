import type { Metadata } from "next";
import { Gaegu } from "next/font/google";
import "./globals.css";

const gaegu = Gaegu({
  variable: "--font-gaegu",
  weight: ["400", "700"],
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "생일 축하 카드",
  description: "이름과 생일만 넣으면 편지봉투에 담긴 생일 카드가 만들어져요.",
  // Cards carry names and birthdays: keep them out of search engines.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={gaegu.variable}>
      <body>{children}</body>
    </html>
  );
}
