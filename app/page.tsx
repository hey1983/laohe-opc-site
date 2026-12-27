import { getArticles, getHome, getTools } from "@/lib/content";
import { Hero } from "@/components/home/Hero";
import { ArchScreen } from "@/components/home/ArchScreen";
import { WheelDetailScreen } from "@/components/home/WheelDetailScreen";
import { ToolsScreen } from "@/components/home/ToolsScreen";
import { ServicesScreen } from "@/components/home/ServicesScreen";
import { QuoteScreen } from "@/components/home/QuoteScreen";

/**
 * 首页：七屏 + 页脚（页脚在 layout 里，全站共用）
 *
 * 顺序冻结（2026-12 双轮改版 v2）：
 *   1 首屏 → 2 双轮驱动 → 3 家装双轮（含 2 篇起号方法论）→ 4 AI新媒体双轮（含最近在更）→
 *   5 开源的其他产物 → 6 我的其他交付 → 7 金句（含微信卡）
 *
 * 原屏 4「我的双轮（作品）」与原屏 5「内容流」已撤：
 *   · 作品卡撤了，作品靠两个双轮子页的 works 区承接（T15：/works/ 列表页也撤了，
 *     现在只剩「账号体系」一条，入口只在家装双轮子页 /laohe-jiaju/ 的 works 区）
 *   · 内容流收进屏 4（aiWheel.updates），行样式复用 .row
 * WorksScreen.tsx / FeedScreen.tsx 两个组件文件保留但不再引用。
 *
 * T16（2026-12-24 站主）：两篇「方法论」文章（家装雷达的起号方法论）从屏 4 挪到
 * 屏 3 底部（.wmethods）—— 它们在首页是 <Link>，点进去就是文章详情（三级页面）。
 * 屏 4 的「最近在更」只留非方法论（观点类），仍不是链接（T10 两级规则不动）。
 * 行数据仍全部来自 content/articles/，这里只按 category 分流，不改内容。
 *
 * 所有文案来自 content/，组件里没有一句中文正文。
 * 这个文件是服务端组件：几个 get* 在 build 时读盘，预渲染成纯 HTML。
 */
export default function HomePage() {
  const home = getHome();
  const tools = getTools();

  /* T16：按 category 分流（Article.category 是 frontmatter 原文）。
     方法论 = 屏 3 底部「起号方法论」的行（T23 起只剩 ip-fupan、content-pipeline 两篇 ——
     老何 12-27：「这里只留下这两篇」；复刻对标、WorkBuddy 知识库改归 category=方法，不再上屏 3）；
     其余 = 屏 4「最近在更」的行（观点 / 方法）。 */
  const allArticles = getArticles();
  const methods = allArticles.filter((a) => a.category === "方法论");
  /* T22（2026-12-27 站主选 C）：屏 4「最近在更的文/视频」只留 3 条，免得这一屏被拉长；
     其余的去 /articles/ 全列（11 篇），底部「全部 N 篇 →」的 N 是全量文章的篇数。
     T27（12-27 老何）：这三行改成手动指定 —— content/home.yml 的 aiWheel.updates.slugs
     （技能的可迁移性 11-27 / 创作者的生态位 11-13 / WorkBuddy 知识库 11-10）；
     slugs 留空就回退原来的「非方法论最新 3 篇」。 */
  const UPDATES_LIMIT = 3;
  const pinnedSlugs = home.aiWheel.updates.slugs ?? [];
  const aiUpdates = pinnedSlugs.length
    ? pinnedSlugs
        .map((slug) => allArticles.find((a) => a.slug === slug))
        .filter((a): a is NonNullable<typeof a> => Boolean(a))
        .slice(0, UPDATES_LIMIT)
    : allArticles.filter((a) => a.category !== "方法论").slice(0, UPDATES_LIMIT);

  /**
   * 首屏机器上的 4 个挂点（顺时针 01→04）。
   * 名字从 content/home.yml 读（两套双轮的 media / product.name），不新增字段、不改文案；
   * 英文 tag 是版式常量（不落 content —— 后台没有这个格子）。
   */
  const stations = [
    {
      name: home.houseWheel.media.name,
      tag: "ACCOUNT 01 · 在更",
      href: "/laohe-jiaju/",
    },
    {
      name: home.houseWheel.product.name,
      tag: "PRODUCT 01 · 开发中",
      /* T10：首页不进二级详情（站主两级规则）——挂点指回本页屏 4（#house-wheel），不再直达 /cooperation/ */
      href: "/#house-wheel",
    },
    {
      name: home.aiWheel.media.name,
      tag: "ACCOUNT 02 · 在更",
      href: "/shiyantian/",
    },
    {
      name: home.aiWheel.product.name,
      tag: "PRODUCT 02 · 未开",
      href: "/xunlianying/",
    },
  ];

  return (
    <>
      <Hero hero={home.hero} stations={stations} />
      <ArchScreen arch={home.arch} />
      <WheelDetailScreen block={home.houseWheel} articles={methods} />
      <WheelDetailScreen block={home.aiWheel} articles={aiUpdates} totalCount={allArticles.length} />
      <ToolsScreen block={home.tools} tools={tools} />
      <ServicesScreen block={home.services} />
      <QuoteScreen block={home.quote} />
    </>
  );
}
