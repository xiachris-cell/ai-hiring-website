import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Startup Company Hiring",
  description: "顶尖 AI 公司招聘 — 大模型、算法、工程、产品等岗位热招中",
  keywords: ["AI招聘", "人工智能", "大模型", "算法工程师", "AI公司"],
  openGraph: {
    title: "AI Startup Company Hiring",
    description: "顶尖 AI 公司招聘平台",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-[#0A0A0A] antialiased">
        {children}
      </body>
    </html>
  );
}
