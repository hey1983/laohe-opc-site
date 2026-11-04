import Link from "next/link";
import type { Home, Work } from "@/lib/content";

/**
 * 屏 4 · 作品 / 案例
 *
 * 数据来自 content/works/*.md。每张卡的阅读顺序是：
 * 编号 + 出处 → 大数字 → 数字的截止日 → 案例图占位 → 一段说明 → 看这个案例。
 *
 * 注意 .card__more 的 margin-top:auto 是这张卡里唯一的 auto（§5.4）——
 * 设计源早期版本有第二个 auto，导致正文贴图只剩 1.4px，卡片内挤成一团。
 */
export function WorksScreen({
  block,
  works,
}: {
  block: Home["works"];
  works: Array<Work & { slug: string }>;
}) {
  return (
    <section className="screen">
      <div className="wrap">
        <div className="cap">
          <h2>{block.title}</h2>
          <p>{block.desc}</p>
        </div>

        <div className="g3">
          {works.map((work, index) => (
            <Link
              key={work.slug}
              href={`/works/${work.slug}/`}
              className="card card--case"
            >
              <div className="card__head">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span>{work.title}</span>
              </div>

              <div className="card__num">{work.metric}</div>
              <div className="card__sub">{work.metricNote}</div>

              {/* 案例图还没给：虚线占位框，明确告诉站主这里缺素材 */}
              <div className="card__ph">{work.placeholder}</div>

              <div className="card__desc">{work.summary}</div>
              <div className="card__more">{block.cardLinkLabel}</div>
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
