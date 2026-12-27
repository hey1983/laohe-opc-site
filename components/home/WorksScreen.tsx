import Link from "next/link";
import type { Work } from "@/lib/content";
import { ScreenCap } from "@/components/home/ScreenCap";

/**
 * 屏 4 · 作品 / 案例
 *
 * 数据来自 content/works/*.md。每张卡的阅读顺序是：
 * 编号 + 出处 → 大数字 → 数字的截止日（可省） → 案例图占位 → 一段说明 → 看这个案例。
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

/**
 * ⚠️ 2026-12 双轮改版后这一屏不再上首页（原屏 4「我的双轮」已撤，
 * 作品靠两个双轮子页的 works 区承接，导航里仍留 /works/ 入口）。
 * 文件按要求保留、不删；字段改成本地类型，不再挂 Home["works"] ——
 * home.yml 的 works 块已经移除，再指过去会构建失败。
 */
type WorksBlock = {
  title: string;
  desc: string;
  moreLabel: string;
  moreHref: string;
  cardLinkLabel: string;
};

export function WorksScreen({
  block,
  works,
}: {
  block: WorksBlock;
  works: Array<Work & { slug: string }>;
}) {
  return (
    <section className="screen">
      <div className="wrap">
        <ScreenCap
          title={block.title}
          desc={block.desc}
          en={`SELECTED\nWORKS\n2026`}
          big
        />

        <div className="g3 g3--two">
          {works.map((work, index) => {
            // 第一张是主卡。数据已经按 order 排好（lib/content.ts），不在这里重排
            const primary = index === 0;
            const { value, unit } = splitMetric(work.metric ?? "");
            // 没有数字的作品（纯作品卡）：走标题放大的另一种版式
            const hasNum = Boolean(work.metric && work.metric.trim());
            return (
              <Link
                key={work.slug}
                href={`/works/${work.slug}/`}
                className={`card card--case ${primary ? "card--main" : "card--sub"} ${
                  hasNum ? "" : "card--text"
                }`}
              >
                <div className="card__head">
                  <span className="no">{String(index + 1).padStart(2, "0")}</span>
                  {hasNum ? <span>{work.title}</span> : null}
                </div>

                {/* 没有数字的作品：标题顶上来当主视觉，图放大一档 */}
                {hasNum ? null : <h3 className="card__name">{work.title}</h3>}

                {hasNum ? (
                  <>
                    <div className="card__num">
                      {value}
                      {unit ? <small> {unit}</small> : null}
                    </div>
                    {/* 截止日是可选的：这一行空着就整块不渲染，不留空缝 */}
                    {work.metricNote ? (
                      <div className="card__sub">{work.metricNote}</div>
                    ) : null}
                  </>
                ) : null}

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
