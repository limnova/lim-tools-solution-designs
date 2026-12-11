import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Noto_Sans_SC } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sc",
  preload: false,
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "蓝本 · 技术方案与文章",
    template: "%s · 蓝本",
  },
  description:
    "记录技术方案的设计取舍、架构演进和工程实践，也收留读完一篇文章后的想法。",
  applicationName: "蓝本",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="zh-CN"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${notoSansSC.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
