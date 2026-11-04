import { getArticles, getHome, getTools, getWorks } from "@/lib/content";
import { Hero } from "@/components/home/Hero";
import { ArchScreen } from "@/components/home/ArchScreen";
import { ToolsScreen } from "@/components/home/ToolsScreen";
import { WorksScreen } from "@/components/home/WorksScreen";
import { FeedScreen } from "@/components/home/FeedScreen";
import { ServicesScreen } from "@/components/home/ServicesScreen";
import { FaqScreen } from "@/components/home/FaqScreen";
import { QuoteScreen } from "@/components/home/QuoteScreen";

/**
 * 首页：八屏 + 页脚（页脚在 layout 里，全站共用）
 *
 * 顺序冻结，与 _布局图/首页长图v3.html 一一对应：
 *   1 首屏 → 2 OPC 架构 → 3 工具 → 4 作品 → 5 内容流 →
 *   6 增值服务 → 7 掏钱之前 → 8 金句
 *
 * 所有文案来自 content/，组件里没有一句中文正文。
 * 这个文件是服务端组件：四个 get* 在 build 时读盘，导出成纯 HTML。
 */
export default function HomePage() {
  const home = getHome();
  const tools = getTools();
  const works = getWorks();
  const articles = getArticles().slice(0, 3);

  return (
    <>
      <Hero hero={home.hero} />
      <ArchScreen arch={home.arch} />
      <ToolsScreen block={home.tools} tools={tools} />
      <WorksScreen block={home.works} works={works} />
      <FeedScreen block={home.feed} articles={articles} />
      <ServicesScreen block={home.services} />
      <FaqScreen block={home.faq} />
      <QuoteScreen block={home.quote} />
    </>
  );
}
