/**
 * 人像位（v2）：一块墨，反白一个字。
 *
 * 站上没有可用人像照片，上一版用的是灰色人形剪影 —— 视觉稿把它判成「像占位符」。
 * v2 的处理是：不假装那是照片，用印刷品里最诚实的手法 —— 一枚墨块压一个字，
 * 和印章同一套语言（`.avatar--88` 的三道内描边就是印面边框）。
 *
 * 字从哪来：取 `hero.identity.name` 的最后一个字（「老何」→「何」）。
 * 不新增内容字段 —— 名字改了，墨块上的字跟着改，不会两处不一致。
 * 颜色全部走 CSS 变量，组件里不出现任何色值。
 */
export function Avatar({ size, char }: { size: 88 | 64; char: string }) {
  return (
    <span className={`avatar avatar--${size}`} aria-hidden="true">
      {char}
    </span>
  );
}
