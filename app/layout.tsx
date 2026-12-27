import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
// 瑞士版覆盖层：必须在 globals.css 之后，靠同特异性后者胜来换皮。
// 删掉这一行就退回 v2，其他一个字不用动。
import "./swiss.css";
// 蒸汽赛博覆盖层（2026-12 方案 B「暗头纸身」）：必须在 swiss.css 之后。
// 删掉这一行就退回瑞士版，其他一个字不用动。
import "./steam.css";
import { getHome, getSite } from "@/lib/content";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ScrollProgress } from "@/components/steam/ScrollProgress";
import { Reveal } from "@/components/steam/Reveal";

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
 * 两个真源，各管一段，不重叠：
 *   content/home.yml 的 site 段 → 品牌名与导航（老何自己改）
 *   content/site.yml           → 微信号、二维码、域名、站点 title/description
 * 两个文件都在 content/ 里，后台都能改，没有藏在 .ts 里的值。
 */
const brand = getHome().site;
const settings = getSite();

export const metadata: Metadata = {
  title: {
    default: settings.title,
    // 子页标题统一「页面名｜老何OPC」。品牌名不再走 brand 变量拼接 ——
    // 老何 2026-12-09 定了标签页就叫「老何OPC」，一处改全站跟着变。
    template: `%s｜老何OPC`,
  },
  description: settings.description,
  applicationName: `${brand.brand} · ${brand.brandMark}`,
  authors: [{ name: brand.brand }],
  // 图标来自 2026-12-21 定稿的 H 盘方案（public/ 下的 favicon-*.png、apple-touch-icon.png、icon-*.png）
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16.png", type: "image/png", sizes: "16x16" },
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  ...(settings.domain ? { metadataBase: new URL(settings.domain) } : {}),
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
        {/*
          进入视口显现的「初态开关」：只有 html.js 才会把 .rv 藏到初态（opacity:0）。
          JS 没加载 / 报了错 → 没有 .js 类，或者 2.6s 兜底把 .rv 全部补成 .in，页面照样完整可读。
        */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(window.__rvReady)return;var l=document.querySelectorAll('.rv:not(.in)');for(var i=0;i<l.length;i++)l[i].classList.add('in');},2600);})();",
          }}
        />
        <ScrollProgress />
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
        <Reveal />
      </body>
    </html>
  );
}
