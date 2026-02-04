import type { Metadata } from "next";
import { Noto_Sans_TC } from "next/font/google";
import "./globals.css";
import { VisualEditsMessenger } from "orchids-visual-edits";
import { FetchInterceptor } from "@/components/FetchInterceptor";

const notoTabsTC = Noto_Sans_TC({
  variable: "--font-noto-sans-tc",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "李孟居產業整合平台｜國防科技與碳基材料顧問",
  description: "李孟居 - 無人機國防供應鏈・碳基複材・智慧材料產業整合顧問",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW" className="scroll-smooth">
      <body
        className={`${notoTabsTC.variable} font-sans antialiased bg-bg-primary text-text-primary overflow-x-hidden`}
      >
        <FetchInterceptor />
        {children}
        <VisualEditsMessenger />
      </body>
    </html>
  );
}
