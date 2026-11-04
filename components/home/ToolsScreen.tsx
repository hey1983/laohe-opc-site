import Link from "next/link";
import type { Home, Tool } from "@/lib/content";

/**
 * 屏 3 · 工具
 *
 * 三张卡的数据来自 content/tools/*.md（不是 home.yml）——
 * 因为这三条会长出详情页，是实体；卡片的标题/描述/标签都跟着文件走。
 * 屏标题、「全部 N 个工具 →」这种屏级文案在 home.yml 里。
 *
 * `{count}` 在这里替换成实际文件数，不写死 —— 加一个 .md 就是四个工具，不用改文案。
 */
export function ToolsScreen({
  block,
  tools,
}: {
  block: Home["tools"];
  tools: Array<Tool & { slug: string }>;
}) {
  return (
    <section className="screen">
      <div className="wrap">
        <div className="cap">
          <h2>{block.title}</h2>
          <p>{block.desc}</p>
        </div>

        <div className="g3">
          {tools.map((tool, index) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}/`}
              className="card card--tool"
            >
              <div className="card__head">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span
                  className={`card__tag${tool.tone === "red" ? " card__tag--red" : ""}`}
                >
                  {tool.typeLabel}
                </span>
              </div>

              {/* 缩略图还没拍：按设计源渲染成灰底占位，不留空框也不放假图 */}
              <div className="card__thumb">{tool.placeholder}</div>

              <div className="card__name">{tool.title}</div>
              <div className="card__desc">{tool.summary}</div>
              <div className="card__more">{block.cardLinkLabel}</div>
            </Link>
          ))}
        </div>

        <Link className="more" href={block.moreHref}>
          {block.moreLabel.replace("{count}", String(tools.length))}
        </Link>
      </div>
    </section>
  );
}
