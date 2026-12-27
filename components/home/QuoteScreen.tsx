import Link from "next/link";
import { getSite, type Home } from "@/lib/content";
import { BrandMark } from "@/components/ui/BrandMark";
import { CopyWeChat } from "@/components/cta/CopyWeChat";

/**
 * 屏 7 · 金句（满版墨 · 封底）
 *
 * 2026-12-21 起：原「屏 7 掏钱之前（FAQ + 微信卡）」整屏撤掉，
 * 微信卡挪到这一屏右侧（#wechat 锚点也挂在这张卡上），
 * 全站所有「加微信」按钮仍然落到这里。
 *
 * 两句大字是两条独立的结构（不是一条自动折行的段落）——
 * 断点写在数据里（lines 数组），不靠 text-wrap、也不靠 max-width 锁宽度。
 * T26（12-27 老何）：「主动性…／偏见、健康。」两行做成一排 + 用红字 →
 *   lines 第二行合并成一句，quote.redLast 让最后一行挂 .quote__line--red 走朱红
 *   （17 个字在一行放不下 56px，这一行在桌面收到 48px，见 swiss.css）。
 *
 * 右侧微信卡用纸色卡片浮在墨底上：二维码要白底才扫得动，
 * 卡片里从上到下是 二维码 → 小字「与老何建联」→ 微信号 → 复制按钮。
 *
 * T13（站主截图红框「这两个地方都去掉」）：
 *   1. 右下角印章「老何」（.quote__mark）不再渲染 —— 字段 home.yml quote.sealMark 保留，内容层不动。
 *   2. 底部落款行（.qft：1px 上边线 + footerLine / footerAside）不再渲染 ——
 *      footerLine / footerAside 字段同样保留不删。
 *   两条 CSS 规则（globals/swiss 的 .quote__mark / .qft）按 lead 要求原样留着，不产生副作用。
 *   注意：原来那 96px 纸色底缝是 .qft 的 margin-bottom 折叠出 section 的；
 *   .qft 删掉后由 steam.css §17 给 .screen--ink 补 margin-bottom: --sp-9 显式复现，
 *   墨底底部的呼吸位改由 .quote-wrap 的 padding-bottom 承担（同为 --sp-9）。
 */
export function QuoteScreen({ block }: { block: Home["quote"] }) {
  const settings = getSite();
  const card = block.wechatCard;

  return (
    /* T11：导航「关于」滚到这一屏（#about）；aside 的 #wechat 不动 */
    <section className="screen screen--ink" id="about">
      <div className="quote-wrap">
        <div className="quote-grid rv">
          <div className="quote">
            <div className="quote__avatar">
              <BrandMark size={64} onDark className="quote__logo" />
            </div>

            {block.lines.map((line, index) => (
              <div
                className={
                  block.redLast && index === block.lines.length - 1
                    ? "quote__line quote__line--red"
                    : "quote__line"
                }
                key={line}
              >
                {line}
              </div>
            ))}

            <div className="quote__sig">{block.signature}</div>

            {/* T11：导航改锚点后 /about/ 的入口（签名下方，小字不抢戏；空 → 不渲染） */}
            {block.aboutLabel && block.aboutHref ? (
              <Link className="tlink quote__about" href={block.aboutHref}>
                {block.aboutLabel}
              </Link>
            ) : null}

            {/* T13：印章「老何」(.quote__mark) 整块删除，见文件头注释 */}
          </div>

          <aside className="qwx" id={card.id} aria-label="加老何微信">
            {/* 有二维码图就显示图，没有就显示虚线占位框。两者高度都是 200，不跳版。 */}
            <div className="qwx__box">
              {settings.qrSrc ? (
                <img src={settings.qrSrc} alt={settings.qrAlt} />
              ) : (
                card.qrPlaceholder
              )}
            </div>

            <div className="qwx__cap">{card.caption}</div>

            <div className="qwx__id">
              {card.wechatIdLabel.replace("{id}", settings.wechat)}
            </div>

            <CopyWeChat
              id={settings.wechat}
              label={card.button}
              doneLabel={card.buttonDone}
            />
          </aside>
        </div>
      </div>

      {/* T13：底部落款行 (.qft.rv：1px 上边线 + footerLine + footerAside) 整块删除 */}
    </section>
  );
}
