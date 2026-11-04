import { site } from "@/data/site";
import { WeChatTrigger } from "../cta/WeChatTrigger";

/**
 * 移动端底部固定 CTA 条（design-spec §5.12）
 * - 只在 ≤767px 出现（≥768 用 CSS 隐藏；静态导出拿不到视口，无法做到「不进 DOM」）
 * - 首屏即常驻，不挂滚动监听，不做 56px 高度跳动
 * - 层级 40：低于 Header(50)，低于 dialog
 */
export function MobileCtaBar() {
  return (
    <div className="ctabar">
      <span className="ctabar__wx">微信号 {site.wechat}</span>
      <WeChatTrigger size="sm">加微信，领《选择》全稿 PDF</WeChatTrigger>
    </div>
  );
}
