import type { Metadata } from "next";
import { WeChatProvider } from "@/components/cta/WeChatProvider";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileCtaBar } from "@/components/layout/MobileCtaBar";
import { site } from "@/data/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: site.title,
    template: `%s｜${site.fullName}`,
  },
  description: site.description,
  applicationName: site.fullName,
  authors: [{ name: site.brand }],
  ...(site.domain ? { metadataBase: new URL(site.domain) } : {}),
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

/**
 * 全局框架：skip link → Header → main → Footer → 移动端底部 CTA 条
 * 微信二维码弹层全站只有一个实例，由 WeChatProvider 提供（任何入口都 open 它）。
 * 静态导出（output: 'export'），<html lang="zh-CN"> 固定。
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <a href="#main" className="skip-link">
          跳到主内容
        </a>

        <WeChatProvider
          wechat={site.wechat}
          qrSrc={site.qrSrc}
          qrAlt={site.qrAlt}
          title={site.wechatDialogTitle}
        >
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <MobileCtaBar />
        </WeChatProvider>
      </body>
    </html>
  );
}
