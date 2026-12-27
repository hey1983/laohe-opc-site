import { Fragment } from "react";
import type { Home } from "@/lib/content";
import { RichText } from "@/components/ui/RichText";
import { ScreenCap } from "@/components/home/ScreenCap";

/**
 * 节点名字 / 图注：太长时用 `<br>` 手动断在语义边界上
 * （「老何的<br>家居雷达」），不让浏览器把「家装魔方」拆成「家装魔 / 方」。
 */
function Lines({ text }: { text: string }) {
  const lines = text.split("<br>");
  return (
    <>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 ? <br /> : null}
          {line}
        </Fragment>
      ))}
    </>
  );
}

function NodeName({ text }: { text: string }) {
  return (
    <span className="wheel__name">
      <Lines text={text} />
    </span>
  );
}

/**
 * 屏 2 · 两套双轮驱动（整屏沉一档：p2，墨底）
 *
 * 2026-12-21 替换原「十块牌子」部门图：老何不要部门图了，改成两套
 * 「自媒体 × 产品 / 跟学」的双轮驱动。
 *
 * 每套一个环形图：
 *   左节点 .wheel__node--media   = 自媒体（红竖条 = 老何亲手做的内容轮）
 *   右节点 .wheel__node--product = 产品 / 跟学（纸白竖条）
 *   圆环顺时针：上弧 导流 →，下弧 ← 选题来源 · 营收
 *   箭头与圆环画在 SVG 里（viewBox 560×360，圆心 280,180，半径 132），
 *   节点用 HTML 绝对定位在圆环左右两个切点上（百分比定位，窄屏等比缩）。
 *
 * 为什么节点不用 SVG <text>：名字长短不一（「老何家装魔方」6 字 vs
 * 「老何的AI内容实验田」9 字），SVG 文字不会自己折行；HTML 节点交给
 * 浏览器排版，字号用容器查询单位 cqw 跟着整图缩放。
 *
 * 状态如实：两套都还在打造中，卡右上角挂 status 标签（content 里的 status），
 * 不画成已经跑通。
 *
 * T15（2026-12-24 站主）：屏 2 底部的「看全部作品 →」按钮（.more）撤掉，
 * 对应 /works/ 列表页也撤（middleware 301 到家装双轮页）；本屏只到金句为止。
 */
export function ArchScreen({ arch }: { arch: Home["arch"] }) {
  return (
    <section className="screen screen--arch" id={arch.id}>
      <div className="wrap">
        <ScreenCap
          title={arch.title}
          desc={arch.desc}
          en={"FLYWHEEL\nMEDIA × PRODUCT"}
        />

        <div className="wheels rv">
          {arch.wheels.map((wheel) => (
            <article className="wheel" key={wheel.no}>
              <header className="wheel__head">
                <span className="wheel__no">{wheel.no}</span>
                <div className="wheel__id">
                  <h3 className="wheel__title">{wheel.title}</h3>
                  <span className="wheel__en" aria-hidden="true">
                    {wheel.en}
                  </span>
                </div>
                <span className="wheel__status">{arch.status}</span>
              </header>

              <div className="wheel__stage">
                {/* 圆环 + 两个顺时针箭头。箭头坐标按圆心 (280,180)、半径 132
                    在 ±45° 处的切线方向算好写死，改半径要一起重算。
                    T22-B：箭头 + 一段朱红弧光包进 .wheel__spin，滚动时整组绕圆心顺时针转
                    （CSS 滚动驱动，见 swiss.css .wheel__spin；HTML 节点在 SVG 外、正立不动）。 */}
                <svg
                  className="wheel__ring"
                  viewBox="0 0 560 360"
                  aria-hidden="true"
                  focusable="false"
                >
                  <circle className="wheel__circle" cx="280" cy="180" r="132" />
                  <g className="wheel__spin">
                    <path className="wheel__arrow" d="M379.7 93 L376.5 79.2 L365.9 89.8 Z" />
                    <path className="wheel__arrow" d="M180.3 267 L183.5 280.8 L194.1 270.2 Z" />
                    <path className="wheel__arc" d="M152.5 145.8 A132 132 0 0 1 280 48" />
                  </g>
                </svg>

                <div className="wheel__node wheel__node--media">
                  <span className="wheel__kind">{wheel.media.kind}</span>
                  <NodeName text={wheel.media.name} />
                </div>

                <div className="wheel__node wheel__node--product">
                  <span className="wheel__kind">{wheel.product.kind}</span>
                  <NodeName text={wheel.product.name} />
                </div>

                <span className="wheel__flow wheel__flow--top">{wheel.forward}</span>
                <span className="wheel__flow wheel__flow--bottom">{wheel.backward}</span>
              </div>

              <p className="wheel__caption">
                <Lines text={wheel.caption} />
              </p>
            </article>
          ))}
        </div>

        <div className="wheel-quote rv">
          <p className="wheel-quote__text">
            <RichText text={arch.quote} />
          </p>
        </div>

        {/* T15：屏 2 底部「看全部作品 →」（.more）与 /works/ 列表页按站主 12-24 指示撤掉；
            作品只留「账号体系」一条，入口只在家装双轮子页 /laohe-jiaju/ 的 works 区 */}
      </div>
    </section>
  );
}
