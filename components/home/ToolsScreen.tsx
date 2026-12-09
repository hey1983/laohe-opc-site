import Link from "next/link";
import type { Home, Tool } from "@/lib/content";
import { ScreenCap } from "@/components/home/ScreenCap";

/**
 * 屏 3 · 工具
 *
 * 三张卡的数据来自 content/tools/*.md（不是 home.yml）——
 * 因为这三条会长出详情页，是实体；卡片的标题/描述/标签都跟着文件走。
 * 屏标题、「全部 N 个工具 →」这种屏级文案在 home.yml 里。
 *
 * `{count}` 在这里替换成实际文件数，不写死 —— 加一个 .md 就是四个工具，不用改文案。
 *
 * v2 的两个改动：
 * 1. 序号从卡头的一大串里单独拎出来挂 .no（9.5 → 28px 等宽）。它现在是一个视觉锚点，
 *    不再是一行灰色小字里的第一个字符。
 * 2. 顶条按 tone 上色，不按「第几张」上色。
 *    视觉稿里写的是 `.card--tool:first-child` —— 它今天等价，因为第一个工具正好是
 *    tone: "blue" 的那个 SKILL。但一旦老何把两张资料拖到前面，:first-child 就会给
 *    「资料」盖上一条「机器可执行」的青条，那是假话。所以这里按语义取：
 *      tone: "blue" → 8px 青顶条 + 青 tag（机器在干）
 *      tone: "red"  → 墨 tag（红已升为装帧色，不再做标签色）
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
        <ScreenCap
          title={block.title}
          desc={block.desc}
          en={`TOOLS\nFREE · 3 ITEMS`}
        />

        <div className="g3">
          {tools.map((tool, index) => {
            const runnable = tool.tone === "blue";
            return (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}/`}
                className={`card card--tool${runnable ? " card--tool-teal" : ""}`}
              >
                <div className="card__head">
                  <span className="no">{String(index + 1).padStart(2, "0")}</span>
                  <span className={`card__tag${runnable ? " card__tag--teal" : ""}`}>
                    {tool.typeLabel}
                  </span>
                </div>

                {/* 缩略图还没拍：按视觉稿渲染成 p3 底占位，不留空框也不放假图 */}
                <div className="card__thumb">{tool.placeholder}</div>

                <div className="card__name">{tool.title}</div>
                <div className="card__desc">{tool.summary}</div>
                <div className="card__more">{block.cardLinkLabel}</div>
              </Link>
            );
          })}
        </div>

        <Link className="more" href={block.moreHref}>
          {block.moreLabel.replace("{count}", String(tools.length))}
        </Link>
      </div>
    </section>
  );
}
