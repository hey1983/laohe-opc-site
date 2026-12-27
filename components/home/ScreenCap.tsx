import { Fragment } from "react";

/**
 * 屏头：超大编号 + 标题 + 右侧英文栏，三列 grid。
 *
 * 编号不用传参 —— 它是纯 CSS 计数器（.cap::before），DOM 里不落节点。
 * 这样加屏、删屏都不用改数字，也不会出现「编号 05 但排在第六屏」这种错位。
 *
 * en 是装饰性英文标签（ORG CHART / SELECTED WORKS 之类），不是正文，
 * 所以在组件里写死，不进 content/ —— 老何不需要在后台改它。
 * 留空则第三列自动空着，grid 不会塌。
 */
export function ScreenCap({
  title,
  desc,
  en,
  big = false,
}: {
  title: string;
  desc: string | string[];
  en?: string;
  /** 短标题（「我的作品」四个字）放大一档，否则 60px 撑不满一行显小 */
  big?: boolean;
}) {
  const lines = Array.isArray(desc) ? desc : [desc];

  return (
    <div className={`cap rv${big ? " cap--big" : ""}`}>
      <div className="cap__txt">
        {/*
          标题原样输出，不做拆分。
          试过按标点切成 inline-block 小段（让浏览器只能在标点处换行），
          但在 1080 这类中窄宽度下容器只剩 564px，「一个公司该有十块牌子，」要 616px，
          强行不拆反而折成三行还多出一个「子，」。
          断行交给 CSS 的 text-wrap: balance 去均分，见 swiss.css。
        */}
        <h2>{title}</h2>
        <p>
          {lines.map((line, index) => (
            <Fragment key={line}>
              {index > 0 ? <br /> : null}
              {line}
            </Fragment>
          ))}
        </p>
      </div>
      {en ? (
        <span className="cap__en" aria-hidden="true">
          {en.split("\n").map((line, index) => (
            <Fragment key={line}>
              {index > 0 ? <br /> : null}
              {line}
            </Fragment>
          ))}
        </span>
      ) : null}
    </div>
  );
}
