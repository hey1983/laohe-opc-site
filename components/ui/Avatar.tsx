/**
 * 头像占位：设计源里的灰人形剪影。
 *
 * 老何的照片还没给，设计源 `首页长图v3.html` 里用的就是这个剪影，
 * 所以它不是「临时凑数」，而是定稿的一部分 —— 换成照片时只需把 fill 指向 <image>。
 * 颜色走 currentColor，由 CSS 的 .avatar svg 决定，组件里不写色值。
 */
export function Avatar({ size }: { size: 88 | 64 }) {
  return (
    <span className={`avatar avatar--${size}`} aria-hidden="true">
      <svg viewBox="0 0 40 40" focusable="false">
        <circle cx="20" cy="14.5" r="6.6" />
        <path d="M5.5 39c0-8.2 6.4-13.2 14.5-13.2S34.5 30.8 34.5 39z" />
      </svg>
    </span>
  );
}
