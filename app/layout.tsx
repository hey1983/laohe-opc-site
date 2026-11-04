import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getHome } from "@/lib/content";
import { site } from "@/data/site";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";

/**
 * 字体：两份自托管文件，走 next/font/local。
 *
 * - song-display.woff2 → 显示层（屏标题 / 竖排大字 / 金句 / 卡片标题）
 *   设计源里写的是 "Source Han Serif SC" 系统 fallback，Windows 上会掉到 SimSun，
 *   笔画糊、字形也不对。挂上文件之后才是老何签字时看到的那一版宋体。
 * - noto-sans-sc.woff2 → 正文与 UI（Source Han Sans 的子集）
 *   系统栈里 Microsoft YaHei 在 Mac / Android 上不存在，挂上文件才能三端一致。
 *
 * 两处 weight 都声明成区间：文件是可变字重，区间声明能让 900（竖排）和 400 同时命中，
 * 不用为每个字重再引入一个文件。
 */
const song = localFont({
  src: "../public/fonts/song-display.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-song",
  fallback: ["Source Han Serif SC", "Noto Serif SC", "SimSun", "serif"],
});

const noto = localFont({
  src: "../public/fonts/noto-sans-sc.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-noto",
  fallback: ["Microsoft YaHei", "Source Han Sans SC", "Noto Sans SC", "sans-serif"],
});

/**
 * 站点元信息里的品牌与全名从 content/home.yml 的 site 段取 ——
 * 那个文件是品牌与导航的唯一真源，data/site.ts 里不再存一份，免得两处打架。
 */
const brand = getHome().site;

export const metadata: Metadata = {
  title: {
    default: site.title,
    template: `%s｜${brand.brand} · ${brand.brandMark}`,
  },
  description: site.description,
  applicationName: `${brand.brand} · ${brand.brandMark}`,
  authors: [{ name: brand.brand }],
  ...(site.domain ? { metadataBase: new URL(site.domain) } : {}),
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

/**
 * 全局框架：跳转链接 → 导航 → main → 页脚。
 *
 * .page 是所有屏的公共容器：定稿宽 1440、居中、同底色。
 * 导航放在 .page 里、main 前面，桌面用绝对定位浮在首屏上方，
 * 窄屏由 CSS 改回文档流 —— 一套 DOM，两套定位，不复制节点。
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className={`${song.variable} ${noto.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          跳到主内容
        </a>

        <div className="page">
          <SiteNav />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
