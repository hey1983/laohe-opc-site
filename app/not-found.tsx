import Link from "next/link";

/**
 * 404（design-spec §5.14）：左对齐，像「缺页」不像「错误弹窗」。
 * 404 用 mono + h1 字号 + ink-2，不做超大字号；三条站内去处；不自动跳转、不倒计时。
 */
export default function NotFound() {
  return (
    <div className="container-page notfound">
      <p className="notfound__code">404</p>
      <h1 className="t-display notfound__title">这一页不在图纸上。</h1>
      <p className="t-body notfound__lead">你要找的东西可能已经改过编号了。</p>
      <div className="notfound__rule">
        <Link href="/" className="tlink">
          首页
        </Link>
        <Link href="/library" className="tlink">
          免费内容库
        </Link>
        <Link href="/works" className="tlink">
          作品
        </Link>
      </div>
    </div>
  );
}
