import Link from "next/link";
import type { Article, Home } from "@/lib/content";

/**
 * 屏 5 · 内容流
 *
 * 三行，每行一条链接：日期 / 栏目 / 标题 / 读 →。
 * 日期在 .md 里是 "2026-10"，显示时换成 "2026.10"（设计源的写法）。
 *
 * 日期是真实排序依据，不写的文章不会被塞一个假日期 ——
 * 排序在 lib/content.ts 里做（日期倒序，同月按 order）。
 */
function formatDate(iso: string): string {
  return iso.replace(/-/g, ".");
}

export function FeedScreen({
  block,
  articles,
}: {
  block: Home["feed"];
  articles: Array<Article & { slug: string }>;
}) {
  return (
    <section className="screen">
      <div className="wrap">
        <div className="cap">
          <h2>{block.title}</h2>
          <p>{block.desc}</p>
        </div>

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
