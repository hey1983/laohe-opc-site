"use client";

import { Fragment, useEffect, useRef } from "react";
import Link from "next/link";
import type { Home } from "@/lib/content";
import { Avatar } from "@/components/ui/Avatar";
import { PerChar, RichText } from "@/components/ui/RichText";
import { SteamRig, type RigStation } from "@/components/steam/SteamRig";
import { SoundToggle } from "@/components/steam/SoundToggle";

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
  const match = /^((?:\d+(?:\.\d+)?|N|X)\s*[个套篇条]?)\s+([\s\S]+)$/.exec(text.trim());
  if (!match) return { num: "", rest: text };
  return { num: match[1], rest: match[2] };
}

/** 墨块上那个字：取名字的最后一个字（「老何」→「何」）。取不到就退回第一个字。 */
function avatarChar(name: string): string {
  return Array.from(name.trim()).pop() ?? name;
}

/**
 * 身份两行里的全角括号整体不断行：
 * 手机窄屏上「两套自媒体+产品的双轮驱动（打造中）」会在括号中间折开，
 * 变成「…（打造 / 中）」。把「（打造中）」包成不折行的一段，
 * 浏览器只会在它前面换行，得到「两套自媒体+产品的双轮驱动 / （打造中）」。
 * 桌面一行放得下时不受影响。
 */
function keepParens(text: string) {
  return text.split(/(（[^）]+）)/g).map((part, index) =>
    /^（[^）]+）$/.test(part) ? (
      <span key={index} className="nowrap">
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

/**
 * 首屏 · 蒸汽赛博（2026-12 夜炉双飞轮）
 *
 * 结构（桌面 ≥1024）：
 *   .hero-k（高 260vh，滚动行程）
 *     └ .hero-k__pin（sticky 100vh，overflow hidden）
 *         ├ SteamRig —— 机器层：双飞轮 SVG + 烟/火星 canvas，z-index 1
 *         ├ .screen.hero —— 文案层（原 DOM 一字不动：who / h1 竖排 / smv / facts /
 *         │                 btns / seal / rig-links / archbar），z-index 2
 *         └ SoundToggle —— 默认关，只认点击
 *
 * 文案层滚动淡出（p 0→0.18）：rAF 节流写 style.opacity / transform；
 * SSR 初始不写 style → 无 JS 时文案完整可见不透明 1。
 * prefers-reduced-motion：不淡出、不滚动驱动（机器层同一开关）。
 *
 * T17（2026-12-27 站主「去重」）：首屏壳体收回一屏高（.hero-k = 100vh，见 steam.css §20），
 * 没有滚动滞留行程 → 滚动淡出在「无行程」时不启用（下方的 span<=2 分支：清内联样式、
 * 不挂 scroll 监听）；有行程时旧逻辑原样保留。机器层同款静态模式在 SteamRig.tsx。
 * ≤1023：壳体由 CSS 退回文档流（globals 同一断点已把 .hero 改成单列），机器层隐藏。
 *
 * 挂点的四个链接（名字从 content 读、href 由 page.tsx 传进来）有两套渲染、同一批 href：
 *   · SteamRig 的 SVG 挂点（真 <a href>，同窗打开，Tab 顺序 01→04）——默认形态
 *   · 这里的 .rig-links 链接行 —— 只在 ≤1023（机器层隐藏）与 reduce+≥1024（机器静止）出现
 * 两者由 CSS 二选一显示，同屏只有一套在渲染与 Tab 序里。
 */
export function Hero({
  hero,
  stations,
}: {
  hero: Home["hero"];
  stations: RigStation[];
}) {
  const shellRef = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const shell = shellRef.current;
    const screen = screenRef.current;
    if (!shell || !screen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* T17（2026-12-27 站主「去重」）：首屏不再有滚动滞留行程（.hero-k = 100vh）。
       无行程时没有「淡出」这回事 —— 清掉内联样式并直接 return：
       不挂 scroll / resize 监听，首屏当普通满屏 section 自然滚走。
       （有行程时下面那套 p 0→0.18 淡出逻辑原样保留，将来壳体再拉高就能用。） */
    if (shell.offsetHeight - window.innerHeight <= 2) {
      screen.style.opacity = "";
      screen.style.transform = "";
      screen.style.visibility = "";
      return;
    }

    let raf = 0;
    const apply = () => {
      raf = 0;
      // ≤1023：CSS 已把开屏改成文档流，不做淡出（清掉内联样式，避免残留）
      if (window.innerWidth < 1024) {
        screen.style.opacity = "";
        screen.style.transform = "";
        screen.style.visibility = "";
        return;
      }
      const top = shell.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(1, shell.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, (window.scrollY - top) / span));
      const cf = Math.min(1, p / 0.18);
      screen.style.opacity = String(1 - cf);
      screen.style.transform = `translateY(${(-14 * cf).toFixed(1)}px)`;
      // 淡到底后文案层不可见：visibility:hidden 顺带把它从 Tab 序与命中测试里摘掉
      // （.hero-k .hero a/button 有 pointer-events:auto，不摘掉会点到「看不见的按钮」）
      screen.style.visibility = cf >= 1 ? "hidden" : "";
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="hero-k skin-kiln" aria-labelledby="hero-h1" ref={shellRef}>
      <div className="hero-k__pin tex-grain tex-grain--anim tex-vignette">
        <SteamRig stations={stations} />

        <div className="screen hero" ref={screenRef}>
          <div className="hero__rule" aria-hidden="true" />

          <div className="who">
            <Avatar size={88} char={avatarChar(hero.identity.name)} src={hero.identity.photo} />
            <div>
              <div className="who__name">{hero.identity.name}</div>
              <div className="who__desc">
                {hero.identity.lines.map((line) => (
                  <span className="who__line" key={line}>
                    {keepParens(line)}
                  </span>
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

          {/* 同样 4 个入口链接的「非机器形态」：一条常显链接（名字 + mono tag，44px 高）。
              什么时候出现（都由 steam.css 决定，默认 display:none）：
                · ≤1023 手机首屏 —— 机器层本来就 display:none，这条是手机唯一通往 4 个对象页的入口
                · prefers-reduced-motion + ≥1024 —— 机器静止时 SVG 挂点会压横条/被裁，改由这条承接
              同屏始终只有一套挂点在渲染与 Tab 序里，不新增第二套 DOM。 */}
          <nav className="rig-links" aria-label="双轮的四个入口">
            {stations.map((st) => (
              <a className="rig-links__item" key={st.href} href={st.href}>
                <span className="rig-links__name">{st.name}</span>
                <span className="rig-links__tag">{st.tag}</span>
              </a>
            ))}
          </nav>

          {/* 底部信息条：v4 的「2 套双轮驱动，4 个轮子，1 个人在转」+ 四个名字 + 日期 / 看双轮 */}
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
              <span className="archbar__deps">{hero.archBar.line}</span>
              <span className="archbar__aside">{hero.archBar.aside}</span>
            </div>
            <div className="archbar__foot">{hero.archBar.footnote}</div>
          </div>
        </div>

        <SoundToggle />
      </div>
    </section>
  );
}
