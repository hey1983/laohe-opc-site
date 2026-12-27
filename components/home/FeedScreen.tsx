import Link from "next/link";
import type { Article } from "@/lib/content";
import { ScreenCap } from "@/components/home/ScreenCap";

/**
 * 屏 5 · 内容流（整屏沉一档：p2）
 *
 * 三行，每行一条链接：日期 / 栏目 / 标题 / 读 →。
 * 日期在 .md 里是 "2026-10"，显示时换成 "2026.10"（视觉稿的写法）。
 *
 * 日期是真实排序依据，不写的文章不会被塞一个假日期 ——
 * 排序在 lib/content.ts 里做（日期倒序，同月按 order）。
 *
 * v2 换了三个视觉：日期 12 → 20（等宽、字重 700）；栏目从「红框小标签」
 * 改成「下划线台账条目」（红不做标签色了）；行分隔线从浅灰换成 p4 结构件色。
 */
function formatDate(iso: string): string {
  return iso.replace(/-/g, ".");
}

/**
 * ⚠️ 2026-12 双轮改版后这一屏不再上首页（首页七屏里没有独立的内容流了：
 * 3 条更新收进了屏 4 aiWheel.updates，行样式照样复用 .row）。
 * 文件按要求保留、不删；字段用本地类型，不再挂 Home["feed"] —— home.yml
 * 的 feed 块已经移除，再指过去会构建失败。哪天要恢复这一屏，把类型换回去即可。
 */
type FeedBlock = {
  title: string;
  desc: string;
  moreLabel: string;
  moreHref: string;
  rowLinkLabel: string;
};

export function FeedScreen({
  block,
  articles,
}: {
  block: FeedBlock;
  articles: Array<Article & { slug: string }>;
}) {
  return (
    <section className="screen screen--sunk">
      <div className="wrap">
        <ScreenCap
          title={block.title}
          desc={block.desc}
          en={`WRITING\nLATEST 3`}
        />

        <div>
          {articles.map((article) => (
            <Link
              key={article.slug}
              href={`/articles/${article.slug}/`}
              className="row"
            >
              <span className="row__date">{formatDate(article.date)}</span>
              <span className="row__cat">{article.category}</span>
              <span className="row__title">{article.title}</span>
              <span className="row__go">{block.rowLinkLabel}</span>
            </Link>
          ))}
        </div>

        <Link className="more" href={block.moreHref}>
          {block.moreLabel}
        </Link>
      </div>
    </section>
  );
}
