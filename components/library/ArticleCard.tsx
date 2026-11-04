import Link from "next/link";
import type { HomeArticle } from "@/data/home";
import { Tag } from "../ui/Tag";

/**
 * 内容条目卡（design-spec §5.4.2，1px 灰线级）
 * 首页唯一用灰线顶线的块——视觉刻意做轻，为的是让证据块与价格块跳出来。
 * 日期为 null 时不渲染日期段（只留阅读时长）：文章没写完就不盖章日期。
 */
export function ArticleCard({ article }: { article: HomeArticle }) {
  return (
    <Link href={article.href} className="art-card">
      <Tag>{article.categoryLabel}</Tag>
      <h3 className="t-h3 art-card__title">{article.title}</h3>
      <p className="t-sm art-card__sum">{article.summary}</p>
      <p className="t-caption art-card__meta">
        {article.date ? `${article.date} · ` : null}
        {article.readingTime}
      </p>
    </Link>
  );
}
