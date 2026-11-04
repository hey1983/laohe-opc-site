import Link from "next/link";

/**
 * 404：像「缺页」，不像「错误弹窗」。
 * 不做超大字号、不自动跳转、不倒计时；给三条站内去处。
 */
export default function NotFound() {
  return (
    <div className="plain">
      <h1 className="plain__title">这一页不在图纸上。</h1>
      <p className="plain__lead">你要找的东西可能已经改过编号了。</p>
      <div className="plain__rule">
        <Link href="/" className="tlink">
          首页
        </Link>
        <Link href="/works/" className="tlink">
          作品
        </Link>
        <Link href="/articles/" className="tlink">
          文章
        </Link>
      </div>
    </div>
  );
}
