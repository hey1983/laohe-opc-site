import type { NextConfig } from "next";

/**
 * 构建配置
 * ============================================================================
 *
 * 【2026-12-09 重要变更】去掉了 output: 'export'
 *
 * 原来是纯静态导出（产物 out/），现在改成 Next 默认模式（产物 .next/）。
 * 触发原因：后台入口 /admin/ 要加 HTTP Basic Auth，需要中间件（middleware.ts）。
 *
 * 为什么必须去掉：
 *   Next 官方的 output: 'export' 不支持中间件。构建时 Next 会把 middleware.ts
 *   编译出来，但静态导出模式下它不会作为边缘函数部署，而是被当成普通静态文件
 *   一起发布 —— 实测 https://laoheai.com/middleware.js 能直接下载到 57 KB 的
 *   中间件源码，等于把守门人挂在墙上当装饰。EdgeOne 的 Next 中间件支持覆盖的是
 *   SSR / ISR 模式，不含静态导出。
 *
 * 去掉之后有什么变化：
 *   - 页面渲染方式没变：全部仍是 Static / SSG 预渲染（18 个 HTML 构建时就生成好），
 *     访问时不需要服务端实时渲染，速度基本不受影响
 *   - 产物目录从 out/ 变成 .next/，EdgeOne 控制台的「输出目录」要同步改
 *   - 多了一层 Next 运行时负责路由和静态资源分发
 *
 * 仍然保留的约束（改这个文件前先读一遍）：
 * 1. images.unoptimized → 不依赖 EdgeOne 的图片优化服务，图片原样输出，最稳
 * 2. 不写 app/api、headers()、cookies()、revalidate —— 保持站点无状态
 * 3. 动态路由一律 generateStaticParams + dynamicParams = false（见 app/[...placeholder]）
 * 4. 站内跳转用 next/link，外链 target="_blank" rel="noopener noreferrer"
 * 5. trailingSlash: true → /library/x/ 对应 library/x/index.html，目录式托管更稳
 */
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // 开发态左下角那个圆形角标会在截图里留一个黑点，验收要截图，关掉
  devIndicators: false,
};

export default nextConfig;
