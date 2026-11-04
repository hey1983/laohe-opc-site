import Link from "next/link";
import { footerCols, footerStatements } from "@/data/home";
import { site } from "@/data/site";
import { CopyButton } from "../cta/CopyButton";

/**
 * 页脚（design-spec §5.6）
 * 底 --paper-2 + 顶线 1px --ink；4 列 / 768 两列 / 375 单列；三条声明原文照抄。
 * 禁止：第二组导航、社交图标墙、newsletter 输入框。
 */
export function Footer() {
  return (
    <footer className="ftr">
      <div className="container-page">
        <div className="ftr__cols">
          {footerCols.map((col) => (
            <div key={col.title}>
              <h2 className="ftr__title">{col.title}</h2>
              <ul>
                {col.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="ftr__a">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="ftr__title">联系</h2>
            <div className="flex items-center gap-3">
              <span className="ftr__wx" id="footer-wechat">
                {site.wechat}
              </span>
              <CopyButton text={site.wechat} selectId="footer-wechat" />
            </div>
            <div className="mt-2">
              {site.email ? (
                <a href={`mailto:${site.email}`} className="ftr__a">
                  {site.email}
                </a>
              ) : (
                <span className="ftr__a ftr__pending">邮箱待补</span>
              )}
            </div>
          </div>
        </div>

        <div className="ftr__statements">
          {footerStatements.map((s) => (
            <p key={s} className="ftr__statement">
              — {s}
            </p>
          ))}
          <p className="ftr__sign">{site.fullName}</p>
        </div>
      </div>
    </footer>
  );
}
