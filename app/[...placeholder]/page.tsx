import Link from "next/link";
import type { Metadata } from "next";
import { getAllRoutes } from "@/lib/content";

/**
 * 首页以外的所有站内落点。
 *
 * 本轮只交首页，但导航、卡片、「全部 →」里的每一条链接都不能撞 404，
 * 所以每个落点都生成一个真页面（可打开、标题正确、noindex），而不是留空。
 *
 * 路径不写死：从 content/ 里读出来。加一个 works/*.md，这里自动多一页；
 * 详情页真正开工时，把对应目录从 getAllRoutes() 里摘掉、换成 app/works/[slug]/page.tsx。
 *
 * dynamicParams = false：表里没有的路径直接 404，不会生成空白壳。
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllRoutes().map((route) => ({
    placeholder: route.path.split("/"),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ placeholder: string[] }>;
}): Promise<Metadata> {
  const { placeholder } = await params;
  const path = placeholder.join("/");
  const entry = getAllRoutes().find((route) => route.path === path);

  return {
    title: entry?.title ?? "页面",
    robots: { index: false, follow: false },
  };
}

export default async function PlaceholderPage({
  params,
}: {
  params: Promise<{ placeholder: string[] }>;
}) {
  const { placeholder } = await params;
  const path = placeholder.join("/");
  const entry = getAllRoutes().find((route) => route.path === path);

  return (
    <div className="plain">
      {/* 页头暗带：和 /knowledge/ 等内页同一套（暗底 + 骨白 + 黄铜细线），
          文案一个字不改 —— 标题、lead、路由注记原样搬进 band__in */}
      <header className="band skin-kiln tex-grain tex-scan plain__band">
        <div className="band__in plain__band-in">
          <h1 className="plain__title">{entry?.title ?? "页面"}</h1>
          <p className="plain__lead">
            这一页还没上线。首页八屏已经交付，其余页面按顺序铺。
          </p>
          <p className="plain__note">路由：/{path}/</p>
        </div>
      </header>
      <div className="plain__body">
        <div className="plain__rule">
          <Link href="/" className="tlink">
            回首页
          </Link>
          <Link href="/articles/" className="tlink">
            文章
          </Link>
        </div>
      </div>
    </div>
  );
}
