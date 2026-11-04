import { getHome } from "@/lib/content";

/**
 * 页脚：高 128，左品牌 + 版权，右社交。
 *
 * 社交项在 content/home.yml 里 href 为空 —— 那表示「还没有链接」，
 * 此时渲染成纯文字而不是 <a href="">。空 href 会把自己重新载入一遍，
 * 看起来像坏了；留白比假入口诚实。
 */
export function SiteFooter() {
  const { footer } = getHome();

  return (
    <footer className="foot">
      <div>
        <div className="foot__name">{footer.name}</div>
        <div>{footer.copyright}</div>
      </div>

      <div className="foot__links">
        {footer.links.map((link) =>
          link.href ? (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label}
            </a>
          ) : (
            <span key={link.label}>{link.label}</span>
          ),
        )}
      </div>
    </footer>
  );
}
