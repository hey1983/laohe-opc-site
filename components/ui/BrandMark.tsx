/**
 * 「何」字几何标记（2026-12-21 定稿 · H 盘方案）。
 *
 * 几何化的「何」：左边人字旁 + 右边「可」，底部那方橙红小块是唯一的重音，
 * 也是「可」字里的「口」被提出来之后留下的位置。
 *
 * 两种配色，跟 H 盘导出的两份 SVG 一一对应：
 *   onDark = false → 纸底（导航、页脚外的浅底场景）：墨 #0E0E0C + 朱红 #E2231A
 *   onDark = true  → 墨底（屏 8 封底、页脚）：暖白 #FFFDF9 + 橙红 #F04E23
 *
 * 图形用 <polygon>/<rect> 直接画，不依赖字体，也不吃 currentColor ——
 * 那个橙红小块是固定的品牌色，不能跟着文字颜色走。
 */
export function BrandMark({
  size = 28,
  onDark = false,
  className,
}: {
  size?: number;
  onDark?: boolean;
  className?: string;
}) {
  const body = onDark ? "#FFFDF9" : "#0E0E0C";
  const accent = onDark ? "#F04E23" : "#E2231A";

  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <polygon points="22,8 34,8 34,92 10,92 10,20" fill={body} />
      <polygon points="66,8 78,8 90,20 90,92 66,92" fill={body} />
      <rect x="34" y="42" width="32" height="18" fill={body} />
      <rect x="40" y="14" width="20" height="10" fill={body} />
      <rect x="41" y="69" width="18" height="23" fill={accent} />
    </svg>
  );
}
