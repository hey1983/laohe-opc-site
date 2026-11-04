import { statusText, type Status } from "@/data/site";

/**
 * 状态徽标（design-spec §5.7）：无边框无底色，5px 圆点 + 8px 间距 + 文字。
 * 语义不靠颜色单独承载——文字已说明状态。
 * 已收尾 / 待公开用空心环（形状差异），在跑 / 已交付用实心点。
 */
export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`status status--${status}`}>
      <span className="status__dot" aria-hidden="true" />
      {statusText[status]}
    </span>
  );
}
