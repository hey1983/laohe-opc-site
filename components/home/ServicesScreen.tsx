import Link from "next/link";
import type { Home } from "@/lib/content";
import { ScreenCap } from "@/components/home/ScreenCap";

/**
 * 屏 6 · 三条路（整屏红底，三张卡全部白底）
 *
 * ⚠️ 这一屏是站主亲自定的，别改：
 *   整屏红底 #C8102E；三张卡全部 #FFFDF6 白底 —— 站主原话「窗口不能还是红色」。
 *   卡 1 课程：黑实心按钮「加微信报名」
 *   卡 2 会员：白底 + 描边按钮「加微信开通」
 *   卡 3 商务合作：白底 + 1px 虚线边框 + 描边按钮「加微信聊」
 *   卡内文字全部墨色；tag / desc / 价格单位用 --k3 一档灰。
 *
 * 映射规则（content/home.yml 一个字没改，只换渲染）：
 *   edge: "red"    → .pkg--main   主力卡，整块翻成纸色 + 黑实心按钮
 *   edge: "black"  → 默认卡       白底 + 描边按钮（由 ghost: true 给 .pkg__btn--ghost）
 *   edge: "dashed" → .pkg--dashed 白底 + 整卡虚线，按钮回描边态（CSS 兜，不靠 ghost）
 *
 * 三个按钮同高同顶：都走 .pkg__btn 的 height 56 + border 1px，
 * 幽灵态只换底色和字色，不动边框宽度 —— 改宽度会让三张卡的按钮顶线差 1px。
 */
const EDGE_CLASS: Record<string, string> = {
  red: " pkg--main",
  black: "",
  dashed: " pkg--dashed",
};

export function ServicesScreen({ block }: { block: Home["services"] }) {
  return (
    <section className="screen screen--red">
      <div className="wrap">
        <ScreenCap
          title={block.title}
          desc={block.desc}
          en={`WORKSHOP\nMEMBERSHIP\nBUSINESS`}
        />

        <div className="g3">
          {block.cards.map((card) => (
            <div
              key={card.title}
              className={`pkg${EDGE_CLASS[card.edge] ?? ""}`}
            >
              <div className="pkg__tag">{card.tag}</div>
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
