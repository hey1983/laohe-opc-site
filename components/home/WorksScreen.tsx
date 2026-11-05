import Link from "next/link";
import type { Home, Work } from "@/lib/content";

/**
 * 屏 4 · 作品 / 案例
 *
 * 数据来自 content/works/*.md。每张卡的阅读顺序是：
 * 编号 + 出处 → 大数字 → 数字的截止日 → 案例图占位 → 一段说明 → 看这个案例。
 *
 * 注意 .card__more 的 margin-top:auto 是这张卡里唯一的 auto ——
 * 卡片内第二处 auto 会让正文贴图只剩 1.4px，挤成一团。
 *
 * v2 分级（两种手段叠在一起）：
 *   主卡（order 第一张）= p0 白面浮起 + 8px 墨顶条 + 数字 88px
 *   次卡                 = p2 沉下去 + 无顶条 + 数字 56px
 * 一眼分出先后 —— 不是靠给某张卡加红边「提一下」（红在本版已是装帧色）。
 *
 * 数字拆单位：`metric` 里数字与单位之间有空格，在第一个空格处断一次，
 * 单位压到 .42em，让「3.7」撑满视觉、单位只做注脚。
 *   "3.7 万粉" → 3.7 + 万粉    "3 个月" → 3 + 个月    "1 个" → 1 + 个
 */
function splitMetric(metric: string): { value: string; unit: string } {
  const match = /^([^\s]+)\s+([\s\S]+)$/.exec(metric.trim());
  if (!match) return { value: metric, unit: "" };
  return { value: match[1], unit: match[2] };
}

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
          {works.map((work, index) => {
            // 第一张是主卡。数据已经按 order 排好（lib/content.ts），不在这里重排
            const primary = index === 0;
            const { value, unit } = splitMetric(work.metric);
            return (
              <Link
                key={work.slug}
                href={`/works/${work.slug}/`}
                className={`card card--case ${primary ? "card--main" : "card--sub"}`}
              >
                <div className="card__head">
                  <span className="no">{String(index + 1).padStart(2, "0")}</span>
                  <span>{work.title}</span>
                </div>

                <div className="card__num">
                  {value}
                  {unit ? <small> {unit}</small> : null}
                </div>
                <div className="card__sub">{work.metricNote}</div>

                {/* 案例图还没给：虚线占位框，明确告诉站主这里缺素材 */}
                <div className="card__ph">{work.placeholder}</div>

                <div className="card__desc">{work.summary}</div>
                <div className="card__more">{block.cardLinkLabel}</div>
              </Link>
            );
          })}
        </div>

        <Link className="more" href={block.moreHref}>
          {block.moreLabel}
        </Link>
      </div>
    </section>
  );
}
