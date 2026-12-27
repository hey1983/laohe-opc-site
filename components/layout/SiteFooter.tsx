import { getHome } from "@/lib/content";
import { BrandMark } from "@/components/ui/BrandMark";

/**
 * 页脚：高 128，左品牌 + 版权，右社交。
 *
 * 社交项在 content/home.yml 里 href 为空 —— 那表示「还没有链接」，
 * 此时渲染成纯文字而不是 <a href="">。空 href 会把自己重新载入一遍，
 * 看起来像坏了；留白比假入口诚实。
 */
export function SiteFooter() {
  const { footer } = getHome();

  /**
   * 版权句在内容层是一整句：
   *   「© 2026 老何的 AI 内容工作站　｜　桂 ICP 备 2026XXXXXX 号」
   * 在这里按「｜」切成两段渲染，不改内容字段 —— 契约里 copyright 就是 string。
   *
   * 为什么要切：375 下这句放不下一行，浏览器自动折行的位置是「…2026XXXXXX」之后，
   * 于是「号」单独掉到下一行，备案号被拦腰截断。切成两段后由 CSS 决定在哪断：
   * 宽屏接排一行（.foot__sep 补回全角空格的间距），窄屏各占一行、各自完整。
   */
  const legal = footer.copyright.split("｜").map((part) => part.trim());

  /**
   * 备案号必须是超链接，指向工信部备案系统 —— 这是法定义务，
   * 广西管局明文要求「首页底部悬挂备案号并链接 beian.miit.gov.cn」，抽查没挂要整改。
   * 判断条件用 /ICP/ 而不是写死「桂ICP备」：换主体、换省份都不用改代码。
   */
  const BEIAN_HREF = "https://beian.miit.gov.cn/";

  return (
    <footer className="foot skin-kiln tex-grain">
      <div>
        <div className="foot__brand">
          <BrandMark size={22} onDark className="foot__logo" />
          <div className="foot__name">{footer.name}</div>
        </div>
        <div className="foot__legal">
          {legal.map((segment, i) => (
            <span key={segment} className="foot__legal-seg">
              {i > 0 && (
                <span className="foot__sep" aria-hidden="true">
                  ｜
                </span>
              )}
              {/ICP/i.test(segment) ? (
                <a
                  className="foot__beian"
                  href={BEIAN_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {segment}
                </a>
              ) : (
                segment
              )}
            </span>
          ))}
        </div>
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
