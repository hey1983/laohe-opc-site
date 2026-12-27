/**
 * 图位组件（档案页图区 + 首页节点卡缩略图共用）
 *
 * 2026-12-21 老何定稿：图片晚点给，没有图的位置一律渲染「占位框」把版式占住。
 *
 * 两条分支，只按 src 判断：
 *   · src 为空 → 占位框 .ph（不是 <img>、不是灰块）：aspect-ratio 按 ratio 撑开；
 *     纸色底 + 1px 墨线边框 + 极淡斜纹；四角定位角标（纯 CSS）；左上角等宽小字 label
 *     + 右下角等宽小字 ratio。整块 aria-hidden="true" 不进读屏。
 *     **不写「待补」「暂无图片」这类字** —— 框本身就是「图还没到」的视觉语言。
 *   · src 有值 → <figure> 内 <img loading="lazy">，aspect-ratio 同 ratio、object-fit: cover；
 *     caption 非空才渲染 figcaption（小字灰）。
 *
 * compact = 首页节点卡的缩略版（112px 宽）：框内只留 ratio 小字，不出 label / caption。
 *
 * 颜色只用现有语义变量（纸 / 墨 / 灰），不硬编码新色。
 */

export type ShotRatio = "3:4" | "4:3" | "16:9" | "1:1" | "9:16" | "6:5";

const RATIO_CSS: Record<ShotRatio, string> = {
  "3:4": "3 / 4",
  "4:3": "4 / 3",
  "16:9": "16 / 9",
  "1:1": "1 / 1",
  "9:16": "9 / 16",
  // T38（12-27 老何）：账号主页截图裁掉手机状态栏后是「宽略大于高」的一段 → 用 6:5 收掉底部空白
  "6:5": "6 / 5",
};

function normalizeRatio(ratio?: string): ShotRatio {
  return ratio && ratio in RATIO_CSS ? (ratio as ShotRatio) : "4:3";
}

export function Shot({
  src,
  alt,
  ratio,
  label,
  caption,
  compact = false,
}: {
  src?: string;
  alt: string;
  ratio?: string;
  label?: string;
  caption?: string;
  compact?: boolean;
}) {
  const r = normalizeRatio(ratio);
  const style = { aspectRatio: RATIO_CSS[r] };

  if (!src) {
    return (
      <div
        className={`ph${compact ? " ph--compact" : ""}`}
        data-ratio={r}
        aria-hidden="true"
        style={style}
      >
        {!compact && label ? <span className="ph__label">{label}</span> : null}
        <span className="ph__ratio">{r}</span>
      </div>
    );
  }

  return (
    <figure className={`shot${compact ? " shot--compact" : ""}`} data-ratio={r}>
      <div className="shot__frame" style={style}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" />
      </div>
      {!compact && caption ? <figcaption className="shot__cap">{caption}</figcaption> : null}
    </figure>
  );
}
