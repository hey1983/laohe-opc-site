import Link from "next/link";
import { getHome } from "@/lib/content";

/**
 * 导航：全站共用，桌面浮在首屏上方（绝对定位，top 32 / 左右 64），
 * 窄屏由 CSS 改回文档流。不收起成汉堡 —— 五个短词，收起来反而多一次点击。
 */
export function SiteNav() {
  const { site } = getHome();

  return (
    <nav className="nav" aria-label="主导航">
      <Link href="/" className="nav__brand">
        {site.brand}
        <em className="nav__mark">{site.brandMark}</em>
      </Link>

      <ul className="nav__list">
        {site.nav.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
