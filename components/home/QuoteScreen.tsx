import { Fragment } from "react";
import { getSite, type Home } from "@/lib/content";
import { Avatar } from "@/components/ui/Avatar";
import { RichText } from "@/components/ui/RichText";

/**
 * 屏 8 · 金句（满版墨 #14120C · 封底）
 *
 * 两句大字是两条独立的结构（不是一条自动折行的段落）——
 * 断点写在数据里（lines 数组），不靠 text-wrap、也不靠 max-width 锁宽度。
 * 设计侧试过用 em 窗口卡断点，中文宽度一变就失手；结构分行是唯一稳的做法。
 *
 * v2：金句 64 → 80，暖白压在墨底上；右下角「老何」印章反过来 ——
 * 暖白底、红字（纸上的手印是红底白字，墨底上的手印就是白底红字）。
 *
 * 墨块上的字取 sealMark 的末字（「老何」→「何」），不新增字段。
 */
export function QuoteScreen({ block }: { block: Home["quote"] }) {
  const settings = getSite();
  const avatarChar = Array.from(block.sealMark.trim()).pop() ?? block.sealMark;

  return (
    <section className="screen screen--ink">
      <div className="quote-wrap">
        <div className="quote">
          <div className="quote__avatar">
            <Avatar size={64} char={avatarChar} />
          </div>

          {block.lines.map((line) => (
            <div className="quote__line" key={line}>
              {line}
            </div>
          ))}

          <div className="quote__sig">{block.signature}</div>
          <div className="quote__mark">{block.sealMark}</div>
        </div>
      </div>

      <div className="qft">
        <div>
          <RichText text={block.footerLine.replace("{id}", settings.wechat)} />
        </div>
        <div>{block.footerAside}</div>
      </div>
    </section>
  );
}
