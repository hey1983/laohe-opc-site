import { Fragment } from "react";
import { getSite, type Home } from "@/lib/content";
import { Avatar } from "@/components/ui/Avatar";
import { RichText } from "@/components/ui/RichText";

/**
 * 屏 8 · 金句
 *
 * 两句大字是两条独立的结构（不是一条自动折行的段落）——
 * 断点写在数据里（lines 数组），不靠 text-wrap、也不靠 max-width 锁宽度。
 * 设计侧试过用 em 窗口卡断点，中文宽度一变就失手；结构分行是唯一稳的做法。
 *
 * 红印章是绝对定位在右下（right 0 / bottom 4），不压字：
 * 第 2 行右端距印章 117px，塞得下一个字。
 */
export function QuoteScreen({ block }: { block: Home["quote"] }) {
  const settings = getSite();

  return (
    <section className="screen">
      <div className="quote-wrap">
        <div className="quote">
          <div className="quote__avatar">
            <Avatar size={64} />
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
