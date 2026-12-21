import { Fragment } from "react";
import Link from "next/link";
import type { Home } from "@/lib/content";
import { Avatar } from "@/components/ui/Avatar";
import { PerChar, RichText } from "@/components/ui/RichText";

/**
 * 竖排大字的拆分规则。
 *
 * 输入一列文字，输出三种块：
 *   [一套]  → 双框（外面两条竖线）
 *   AI      → 拉丁块（等宽、字号 80）
 *   其余    → 一字一块
 *
 * 为什么不用 writing-mode：竖排文本在 flex 布局里无法控制每列高度，
 * 一旦字数变化就会溢出或被裁掉。一字一块最笨，但它在任何视口下都不会错位。
 */
type Chunk =
  | { kind: "ch"; text: string }
  | { kind: "brk"; text: string }
  | { kind: "lat"; text: string };

function tokenizeColumn(column: string): Chunk[] {
  const chunks: Chunk[] = [];
  const pushChars = (segment: string) => {
    for (const ch of segment) {
      if (ch.trim()) chunks.push({ kind: "ch", text: ch });
    }
  };

  const pattern = /\[([^\]]+)\]|[A-Za-z]+/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(column)) !== null) {
    if (match.index > last) pushChars(column.slice(last, match.index));
    if (match[1] !== undefined) {
      chunks.push({ kind: "brk", text: match[1] });
    } else {
      chunks.push({ kind: "lat", text: match[0] });
    }
    last = pattern.lastIndex;
  }
  if (last < column.length) pushChars(column.slice(last));

  return chunks;
}

/**
 * 数据卡的一条拆成三段：数字 / 文字 / 截止日。
 *
 * v2 给数字下了重手（22px 等宽、深墨、min-width 44 对齐），所以「1 本书，5 章金句」
 * 这一整句不能再当一个整体排版 —— 数字必须单独出来。
 *
 * 文案一个字没改：只在第一个空格处断一次。
 *   "3.7 万+ 四平台粉丝合计（37,500）" → n="3.7"  t="万+ 四平台粉丝合计（37,500）"
 *   "1 本书，5 章金句（《选择》）"      → n="1"    t="本书，5 章金句（《选择》）"
 * 万一起头不是数字（后台改文案时不慎删了数字），整句退回 .t，不凭空造一个 0。
 */
function splitFact(text: string): { num: string; rest: string } {
  // 「N 个」里的 N 也要算数字，否则三行里两行数字放大、一行不放大，看着像漏了。
  // 单位（个 / 套）跟着数字一起放大，不然「1」和「个」中间隔着一道 44px 的空，
  // 读起来像是两件事。
  const match = /^((?:\d+(?:\.\d+)?|N)\s*[个套]?)\s+([\s\S]+)$/.exec(text.trim());
  if (!match) return { num: "", rest: text };
  return { num: match[1], rest: match[2] };
}

/** 墨块上那个字：取名字的最后一个字（「老何」→「何」）。取不到就退回第一个字。 */
function avatarChar(name: string): string {
  return Array.from(name.trim()).pop() ?? name;
}

export function Hero({ hero }: { hero: Home["hero"] }) {
  return (
    <section className="screen hero" aria-labelledby="hero-h1">
      <div className="hero__rule" aria-hidden="true" />

      <div className="who">
        <Avatar size={88} char={avatarChar(hero.identity.name)} />
        <div>
          <div className="who__name">{hero.identity.name}</div>
          <div className="who__desc">
            {hero.identity.lines.map((line, index) => (
              <Fragment key={line}>
                {index > 0 ? <br /> : null}
                {line}
              </Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* 读屏读 plain（一整句），视觉读逐字块；两者内容一致，只是排版方式不同 */}
      <h1 id="hero-h1" className="hero__h1" aria-label={hero.headline.plain}>
        {hero.headline.columns.map((column, columnIndex) => (
          <span
            key={column}
            className={`vcol ${columnIndex === 0 ? "vcol--a" : "vcol--b"}`}
            aria-hidden="true"
          >
            {tokenizeColumn(column).map((chunk, chunkIndex) => {
              if (chunk.kind === "brk") {
                return (
                  <span key={chunkIndex} className="vcol__brk">
                    {Array.from(chunk.text).map((ch, chIndex) => (
                      <span key={chIndex} className="vcol__ch">
                        {ch}
                      </span>
                    ))}
                  </span>
                );
              }
              if (chunk.kind === "lat") {
                return (
                  <span key={chunkIndex} className="vcol__lat">
                    {chunk.text}
                  </span>
                );
              }
              return (
                <span key={chunkIndex} className="vcol__ch">
                  {chunk.text}
                </span>
              );
            })}
          </span>
        ))}
      </h1>

      <p className="smv">
        <PerChar text={hero.subhead} />
      </p>

      <ul className="facts">
        {hero.facts.map((fact) => {
          const { num, rest } = splitFact(fact.text);
          return (
            <li key={fact.text}>
              {num ? <span className="n">{num}</span> : null}
              <span className="t">{rest}</span>
              {fact.note ? <span className="note">{fact.note}</span> : null}
            </li>
          );
        })}
      </ul>

      <div className="btns">
        <a className="btn" href={hero.primaryCta.href}>
          {hero.primaryCta.label}
        </a>
        <Link className="btns__link" href={hero.secondaryCta.href}>
          {hero.secondaryCta.label}
        </Link>
      </div>

      <div className="seal">
        {hero.seal.mark ? <span className="seal__mark">{hero.seal.mark}</span> : null}
        <span className="seal__text">
          {hero.seal.lines.map((line, index) => (
            <Fragment key={line}>
              {index > 0 ? <br /> : null}
              {line}
            </Fragment>
          ))}
        </span>
      </div>

      {/* 红带：背景由 .hero::after 铺（top 692 到屏底），这里只管文字与栏线 */}
      <div className="archbar">
        <div className="archbar__row">
          <div className="archbar__title">
            <RichText text={hero.archBar.title} />
          </div>
          <div className="archbar__meta">
            <span className="archbar__date">{hero.archBar.note}</span>
            <Link className="archbar__link" href={hero.archBar.link.href}>
              {hero.archBar.link.label}
            </Link>
          </div>
        </div>
        <div className="archbar__row">
          <span className="archbar__deps">{hero.archBar.departments}</span>
          <span className="archbar__aside">{hero.archBar.aside}</span>
        </div>
        <div className="archbar__foot">{hero.archBar.footnote}</div>
      </div>
    </section>
  );
}
