import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "文档转公众号排版",
  description: "将飞书文档转换为微信公众号排版格式",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
