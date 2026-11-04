import Link from "next/link";
import type { Home } from "@/lib/content";

/**
 * 屏 6 · 增值服务：三张等高卡
 *
 * 关键一条（踩过坑的）：前两张卡的顶边 4px 色条必须是 box-shadow: inset，
 * 不能用 border-top —— border 会占掉 4px 布局，把卡内首行往下推 3px，
 * 三张并排读的时候第一张的字明显比第三张低。第三张是整卡 1px 虚线，也不加色条。
 *
 * 三个按钮同高同顶：都走 .pkg__btn 的 height 48 + border 1px，
 * 幽灵态只换底色和字色，不动边框宽度。设计源早期版本这里是 45 / 47 / 45 三个高度。
 */
const EDGE_CLASS: Record<string, string> = {
  red: " pkg--red",
  black: " pkg--black",
  dashed: " pkg--dashed",
};

export function ServicesScreen({ block }: { block: Home["services"] }) {
  return (
    <section className="screen" style={{ background: "var(--surface-band)" }}>
      <div className="wrap">
        <div className="cap">
          <h2>{block.title}</h2>
          <p>{block.desc}</p>
        </div>

        <div className="g3">
          {block.cards.map((card) => (
            <div
              key={card.title}
              className={`pkg${EDGE_CLASS[card.edge] ?? ""}`}
            >
              <div
                className={`pkg__tag${card.tone === "grey" ? " pkg__tag--grey" : ""}`}
              >
                {card.tag}
              </div>
              <h3 className="pkg__name">{card.title}</h3>
              <p className="pkg__desc">{card.summary}</p>

              <div
                className={`pkg__price${card.priceMono ? "" : " pkg__price--note"}`}
              >
                {card.price}
                {card.priceUnit ? <small>{card.priceUnit}</small> : null}
              </div>

              <a
                className={`pkg__btn${card.ghost ? " pkg__btn--ghost" : ""}`}
                href={card.href}
              >
                {card.button}
              </a>
            </div>
          ))}
        </div>

        <Link className="more" href={block.moreHref}>
          {block.moreLabel}
        </Link>
      </div>
    </section>
  );
}
