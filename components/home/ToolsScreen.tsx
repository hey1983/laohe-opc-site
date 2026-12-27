import Link from "next/link";
import type { Home, Tool } from "@/lib/content";
import { ScreenCap } from "@/components/home/ScreenCap";

/**
 * 屏 3 · 工具
 *
 * 三张卡的数据来自 content/tools/*.md（不是 home.yml）——
 * 因为这三条会长出详情页，是实体；卡片的标题/描述/标签都跟着文件走。
 * 屏标题、「全部 N 个工具 →」这种屏级文案在 home.yml 里。
 *
 * `{count}` 在这里替换成实际文件数，不写死 —— 加一个 .md 就是四个工具，不用改文案。
 *
 * v2 的两个改动：
 * 1. 序号从卡头的一大串里单独拎出来挂 .no（9.5 → 28px 等宽）。它现在是一个视觉锚点，
 *    不再是一行灰色小字里的第一个字符。
 * 2. 顶条按 tone 上色，不按「第几张」上色。
 *    视觉稿里写的是 `.card--tool:first-child` —— 它今天等价，因为第一个工具正好是
 *    tone: "blue" 的那个 SKILL。但一旦老何把两张资料拖到前面，:first-child 就会给
 *    「资料」盖上一条「机器可执行」的青条，那是假话。所以这里按语义取：
 *      tone: "blue" → 8px 青顶条 + 青 tag（机器在干）
 *      tone: "red"  → 墨 tag（红已升为装帧色，不再做标签色）
 */
export function ToolsScreen({
  block,
  tools,
}: {
  block: Home["tools"];
  tools: Array<Tool & { slug: string }>;
}) {
  // 首页只摆带 group 的开源 Skills（2026-12-21 起是 9 份）；
  // 旧的三个工具没有 group，留在 /tools/ 列表里，不覆盖也不删除。
  const featured = tools.filter((tool) => tool.group);
  const shown = featured.length > 0 ? featured : tools;
  const knowledge = block.knowledge;

  return (
    /* T11：导航「工具」滚到这一屏（#tools）*/
    <section className="screen" id="tools">
      <div className="wrap">
        {/*
          英文小标不再写「FREE · {n} ITEMS」：加了知识库卡之后，那个数只是 Skills 的份数，
          放在屏头会被读成「全部产物就 9 个」。改成 OPEN SOURCE / SKILLS × 9。
        */}
        <ScreenCap
          title={block.title}
          desc={block.desc}
          en={`OPEN SOURCE\nSKILLS × ${shown.length}`}
        />

        <div className="g3 g3--skills rv">
          {shown.map((tool, index) => {
            const runnable = tool.tone === "blue";
            return (
              /* T10：首页不进二级详情（站主两级规则）——9 张卡整卡指向工具一级页 /tools/，
                 点进哪份工具的详情由 /tools/ 列表承接，不再直达 /tools/<slug>/ */
              <Link
                key={tool.slug}
                href="/tools/"
                className={`card card--tool card--skill${runnable ? " card--tool-teal" : ""}`}
              >
                <div className="card__head">
                  <span className="no">{String(index + 1).padStart(2, "0")}</span>
                  {tool.group ? <span className="card__group">{tool.group}</span> : null}
                  <span className={`card__tag${runnable ? " card__tag--teal" : ""}`}>
                    {tool.typeLabel}
                  </span>
                </div>

                <div className="card__name">{tool.title}</div>
                <div className="card__desc">{tool.summary}</div>
                <div className="card__more">{block.cardLinkLabel}</div>
              </Link>
            );
          })}
        </div>

        {/*
          第 10 张卡：家装知识库。它不是一个 Skill，所以不塞进 3×3 网格
          （多一格就把「9 个 skills」这个计数承诺破了），通栏排在网格后面。
          href 为空 → 只渲染 linkLabel 纯文字（没有按钮态、没有箭头），
          读者不会去点一个不存在的仓库。
        */}
        {/* T11：导航「知识库」落到这张卡（#knowledge）——它嵌在屏 5 里，不是单独一屏 */}
        {/* T25（12-27 老何）：左侧补一张同套 riso 插画（img 留空则不出图，版式不变） */}
        <article className={`kcard rv${knowledge.img ? " kcard--shot" : ""}`} id="knowledge">
          {knowledge.img ? (
            <figure className="kcard__shot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={knowledge.img} alt={knowledge.title} loading="lazy" />
            </figure>
          ) : null}

          <div className="kcard__main">
            <span className="kcard__tag">{knowledge.tag}</span>
            <h3 className="kcard__name">{knowledge.title}</h3>
            <p className="kcard__desc">{knowledge.desc}</p>
            {/* T26（12-27 老何）：钩子 —— 想搭自己的知识库 → 来老何的线下训练营 */}
            {knowledge.hookLabel && knowledge.hookHref ? (
              <Link className="kcard__hook" href={knowledge.hookHref}>
                {knowledge.hookLabel}
              </Link>
            ) : null}
          </div>

          <div className="kcard__side">
            <span className="kcard__status">{knowledge.status}</span>
            {knowledge.href ? (
              <Link className="kcard__link" href={knowledge.href}>
                {knowledge.linkLabel}
              </Link>
            ) : (
              <span className="kcard__note">{knowledge.linkLabel}</span>
            )}
          </div>
        </article>

        <Link className="more rv" href={block.moreHref}>
          {block.moreLabel.replace("{count}", String(shown.length))}
        </Link>
      </div>
    </section>
  );
}
