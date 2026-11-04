import type { NextConfig } from "next";

/**
 * 静态导出配置（site-spec §7.2 五条硬约束，逐条落地）
 * 1. output: 'export' + images.unoptimized → 产物只有静态文件，可直接扔给 EdgeOne Pages
 * 2. 不写 app/api、middleware、headers()、cookies()、revalidate
 * 3. 动态路由一律 generateStaticParams + dynamicParams = false（见 app/[...placeholder]）
 * 4. 站内跳转用 next/link，外链 target="_blank" rel="noopener noreferrer"
 * 5. trailingSlash: true → /library/x/ 导出成 library/x/index.html，目录式托管更稳
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // 开发态左下角那个圆形角标会在截图里留一个黑点，验收要截图，关掉
  devIndicators: false,
};

export default nextConfig;
