import Link from "next/link";
import type { Metadata } from "next";

/**
 * 首页以外的路由占位壳。
 *
 * 为什么存在：本阶段只交付首页 + 全局框架，但导航、页脚、卡片里的站内链接
 * 一个都不能跳 404（site-spec：无死链）。所以除 / 以外的 10 个路由，
 * 全部用 generateStaticParams 静态生成一个「施工中」页，链接点得开、不撞空墙。
 *
 * 后续每铺一页，就把对应目录从 PATH_TITLES 里删掉、换成真正的 app/<route>/page.tsx。
 * dynamicParams = false：没列在这里的路径直接 404，不会生成空白页。
 */

export const dynamicParams = false;

const PATH_TITLES: Record<string, string> = {
  works: "作品",
  "works/xuanze": "《选择》",
  "works/ai-floorplan-3d": "AI 户型图转 3D",
  "works/jiaju-leida": "家居雷达",
  "works/ai-shiyantian": "AI 实验田",
  "works/chuhai": "出海店铺",
  // ruanzhuang / pinpai-zixun / xinmeiti-peipao 按 spec v1.1.10 首发一律不生成（404 + 不进列表 + 不进 sitemap），
  // 所以这里也不给占位页，否则等于给一个「永久 404」的 slug 造了可达入口
  library: "免费内容库",
  "library/c/method": "方法论",
  "library/c/workflow": "工作流",
  "library/c/evidence": "证据",
  "library/c/zhuangxiu": "装修决策",
  "library/9-steps-behind-a-3min-video": "一条 3 分半的视频，前面有 9 道工序",
  "library/acceptance-criteria-first": "我先写死验收标准，然后才开始讲课",
  "library/floorplan-to-3d-room": "我把户型图丢给 AI，它还我一个能转的 3D 房间",
  book: "《选择》",
  courses: "课程与陪跑",
  member: "轻会员",
  about: "关于老何",
  business: "商务合作",
};

export function generateStaticParams() {
  return Object.keys(PATH_TITLES).map((path) => ({
    placeholder: path.split("/"),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ placeholder: string[] }>;
}): Promise<Metadata> {
  const { placeholder } = await params;
  const name = PATH_TITLES[placeholder.join("/")] ?? "页面";
  return {
    title: name,
    robots: { index: false, follow: false },
  };
}

export default async function PlaceholderPage({
  params,
}: {
  params: Promise<{ placeholder: string[] }>;
}) {
  const { placeholder } = await params;
  const key = placeholder.join("/");
  const name = PATH_TITLES[key] ?? "页面";

  return (
    <div className="container-page placeholder">
      <div className="sec-mark" aria-hidden="true" />
      <h1 className="t-h1 mt-12">{name}</h1>
      <p className="t-body lead">
        这一页不在本轮交付范围内。首页与全站框架已交付。
      </p>
      <div className="placeholder__rule">
        <p className="t-sm">
          <Link href="/" className="tlink">
            回首页
          </Link>
        </p>
        <p className="t-caption mt-3 text-ink-2">
          路由：/{key}/（占位页，内容尚未上线）
        </p>
      </div>
    </div>
  );
}
