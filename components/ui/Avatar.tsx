/**
 * 人像位。
 *
 * 有真人照（hero.identity.photo）就显示照片；没有就退回墨块压一个字：
 * 取 `hero.identity.name` 的最后一个字（「老何」→「何」），和印章同一套语言
 * （`.avatar--88` 的三道内描边就是印面边框）。
 *
 * 照片的裁切在图片文件本身完成（480×480，头居中），这里只管等比裁满方框
 * （object-fit: cover），不改比例、不拉伸。
 */
export function Avatar({
  size,
  char,
  src,
}: {
  size: 88 | 64;
  char: string;
  src?: string;
}) {
  return (
    <span
      className={`avatar avatar--${size}${src ? " avatar--photo" : ""}`}
      aria-hidden="true"
    >
      {src ? <img src={src} alt="" loading="eager" /> : char}
    </span>
  );
}
