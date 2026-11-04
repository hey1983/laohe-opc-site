import Link from "next/link";
import { navItems, site } from "@/data/site";
import { WeChatTrigger } from "../cta/WeChatTrigger";

/**
 * Header（design-spec §5.5）
 * - ≥1024：h64，字标 + 4 导航 + 主按钮 sm；底线 1px --rule 常驻
 * - <1024：h56，字标 + 44×44 汉堡；菜单用原生 <details>，0 JS
 * - sticky 实底 --paper，不做滚动阴影（那条最容易毁纸感）
 * - 不手写 aria-expanded：<details> 已原生暴露展开状态
 */
export function Header() {
  return (
    <header className="hdr">
      <div className="container-page">
        <div className="hdr__inner">
          <Link href="/" className="brand" aria-label={`${site.brand}·${site.brandSuffix}，回首页`}>
            <span className="brand__name">{site.brand}</span>
            <span className="brand__suffix">·{site.brandSuffix}</span>
          </Link>

          <nav className="nav" aria-label="主导航">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="nav__a">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hdr__cta">
            <WeChatTrigger size="sm">加微信，领《选择》全稿 PDF</WeChatTrigger>
          </div>

          <details className="mobmenu">
            <summary>
              <span className="burger" aria-hidden="true">
                <span />
                <span />
              </span>
              <span className="sr-only">菜单</span>
            </summary>

            <div className="mobmenu__panel">
              <nav aria-label="移动导航">
                <ul className="mobmenu__list">
                  {navItems.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="mobmenu__a">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mobmenu__foot">
                <WeChatTrigger size="sm" full>
                  加微信，领《选择》全稿 PDF
                </WeChatTrigger>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
