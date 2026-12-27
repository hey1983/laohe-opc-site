import Link from "next/link";
import { getHome } from "@/lib/content";
import { BrandMark } from "@/components/ui/BrandMark";

/**
 * 导航（蒸汽赛博 · 暗场条）：
 *   · 外层 .skin-kiln + .tex-grain —— 暗场半透明底 + 纸纹噪点 + 底边黄铜细线（样式都在 steam.css）
 *   · 每项前面挂等宽编号 01–06（span.nav__no，aria-hidden）—— 编号是版式，不进 content
 *   · 桌面浮在首屏上方（absolute top 0，高 64）；≤1023 由 CSS 退回文档流（globals 同断点）
 * 结构没变：仍是 nav > a.nav__brand + ul.nav__list > li > a
 */
export function SiteNav() {
  const { site } = getHome();

  return (
    <nav className="nav skin-kiln tex-grain" aria-label="主导航">
      <Link href="/" className="nav__brand">
        <BrandMark size={28} className="nav__logo" />
        {site.brand}
        <em className="nav__mark">{site.brandMark}</em>
      </Link>

      <ul className="nav__list">
        {site.nav.map((item, index) => (
          <li key={item.href}>
            <Link href={item.href}>
              <span className="nav__no" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
