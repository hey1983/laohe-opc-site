import Link from "next/link";
import type { Home } from "@/lib/content";
import { ScreenCap } from "@/components/home/ScreenCap";

/**
 * 屏 6 · 三条路（整屏红底，三张卡全部白底）
 *
 * ⚠️ 这一屏是站主亲自定的，别改：
 *   整屏红底 #C8102E；三张卡全部 #FFFDF6 白底 —— 站主原话「窗口不能还是红色」。
 *   2026-12 起三张卡是：线上咨询（主力卡）/ 线下跟学（描边按钮）/ 商务合作（整卡虚线）。
 *   （原来的两张已撤：会员停售，原先单卖的课已并进线下训练营 —— 那条在 /cooperation/ 上。）
 *   卡内文字全部墨色；tag / desc / 价格单位用 --k3 一档灰。
 *
 * 三张卡的价格形态刻意不同：定值（¥ 99 ＋ / 小时（首次））/ 时长（3 个月起）/
 * 面谈（价格面谈，不公开报价）—— 屏幕上一眼能看出计价方式不一样。
 * priceMono 为 false 时走 .pkg__price--note（注释体，不当数字排）。
 *
 * 映射规则（只换渲染，字段全在 content/home.yml）：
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
    /* T11：导航「合作」滚到这一屏（#services）*/
    <section className="screen screen--red" id="services">
      <div className="wrap">
        {/*
          英文小标 2026-12 随之换掉：原写死 WORKSHOP / MEMBERSHIP / BUSINESS ——
          MEMBERSHIP（会员）已停售，三张卡现在是 线上咨询 / 线下跟学 / 商务合作。
        */}
        <ScreenCap
          title={block.title}
          desc={block.desc}
          en={`CONSULT\nAPPRENTICE\nBUSINESS`}
        />

        <div className="g3 rv">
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

        <Link className="more rv" href={block.moreHref}>
          {block.moreLabel}
        </Link>
      </div>
    </section>
  );
}
