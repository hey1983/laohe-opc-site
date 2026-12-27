import Link from "next/link";
import type { Article, Home, WheelNodeCard } from "@/lib/content";
import { ScreenCap } from "@/components/home/ScreenCap";
import { Shot } from "@/components/archive/Shot";

/**
 * 屏 3 / 屏 4 · 两个双轮（一个组件服务两屏）
 *
 * 两屏的结构基本一样：屏头 → 两张并列的节点卡（自媒体轮 / 产品轮）→ 底部入口。
 * 差别在两段行数据（都由页面读 content/articles/ 传进来，这里只吃标签文案）：
 *   · 屏 4 的「最近在更」（.wupdates）—— T16 起只留非方法论（观点）行。
 *     T25（12-27 老何）：三行原来点不进详情页 → 改成 <Link> 直进 /articles/<slug>/，行尾带「读 →」，
 *     跟屏 3 的 .wmethods 行同一个做法（a.row + row__go）。
 *   · 屏 3 的「起号方法论」（.wmethods）—— T16 从屏 4 挪来：category=方法论 的两篇，
 *     这两行是 <Link>，直接进文章详情（三级页面），所以带行尾「读 →」（rowGo）。
 *
 * 三条硬规则：
 *   1. linkHref 为空 → 整条链接不渲染。宁可只剩标题和描述，也不留一个点不动的「关注 →」。
 *   2. en 两行英文小标来自 content（block.en），ScreenCap 接收入参，不在组件里写死。
 *   3. 行样式复用首页老屏 5 的 .row（编号·栏目 / 标题 / 日期 / 读）。T10 起屏 4 的更新行
 *      不是链接：首页不进二级详情（站主两级规则）；T25（12-27 老何）改回来——屏 4 三行
 *      也能点进文章详情；T16 起屏 3 的方法论行同样是三级详情入口（a.row + row__go）。
 */
function formatDate(iso: string): string {
  return iso.replace(/-/g, ".");
}

/** 一张节点卡：kind 小标签 → name（宋体标题）→ 一句描述 → facts（2–3 条等宽）→ 可选链接
 *  placeholder：只有自媒体节点（有账号主页可截）才在无图时留缩略占位框；
 *  产品节点（魔方开发中 / 训练营未开）不放假图、也不留空框 —— 有 shot 才出图。 */
function NodeCard({ node, placeholder }: { node: WheelNodeCard; placeholder: boolean }) {
  const hasShot = Boolean(node.shot) || placeholder;

  return (
    /* 2026-12-21：图晚点给，shot 为空也占住 112px 缩略位（占位框缩略版只留 ratio 小字）——
       老何要能在首页看到图将来落在哪，不留一块空白。 */
    <article className={hasShot ? "wnode wnode--shot" : "wnode"}>
      {node.shot ? (
        <figure className="wnode__shot">
          {/* 3:4 竖图（账号作品墙 / 课程名片 / 概念图），顶部对齐裁切 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={node.shot} alt={node.name} loading="lazy" />
        </figure>
      ) : placeholder ? (
        <Shot src="" alt="" ratio="3:4" compact />
      ) : null}

      <div className="wnode__body">
        <span className="wnode__kind">{node.kind}</span>
        <h3 className="wnode__name">{node.name}</h3>
        <p className="wnode__desc">{node.desc}</p>

        {node.facts.length ? (
          <ul className="wnode__facts">
            {node.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        ) : null}

        {node.linkHref ? (
          <Link className="wnode__link" href={node.linkHref}>
            {node.linkLabel}
          </Link>
        ) : node.searchNote ? (
          /* 平台链接还没给：用一句话说明去哪搜，不留点不动的「关注」 */
          <p className="wnode__note">{node.searchNote}</p>
        ) : null}
      </div>
    </article>
  );
}

export function WheelDetailScreen({
  block,
  articles,
  totalCount,
}: {
  block: Home["houseWheel"] | Home["aiWheel"];
  /** T16：屏 3 传 category=方法论 的文章（T22 起 4 篇全列）；屏 4 传其余里最近的 3 条（T22） */
  articles?: Array<Article & { slug: string }>;
  /** T22：文章全量篇数（屏 4「全部 {count} 篇 →」里的数字，不是本屏只显示的那 3 条） */
  totalCount?: number;
}) {
  // 屏 4 才有 updates 块；屏 3 没有这个键，用 in 判存在
  const updates = "updates" in block ? block.updates : null;
  // T16：屏 3 才有 methods 块（屏 4 没有这个键）；标签都可选，缺省按不渲染处理
  const methods = "methods" in block ? block.methods : null;

  return (
    /* T10：给屏挂 id（block.id：house-wheel / ai-wheel）——
       首页挂点 02 的 /#house-wheel 与 /laohe-jiaju/ 的「回首页看这一格 →」都落到这一屏 */
    <section className="screen" id={block.id}>
      <div className="wrap">
        <ScreenCap title={block.title} desc={block.desc} en={block.en} />

        {/* 状态挂在这一屏的卡组上（跟屏 2 的「打造中」同一套语气），不写满假进度 */}
        <div className="wstatus-row rv">
          <span className="wnode__status">{block.status}</span>
        </div>

        <div className="wpair rv">
          <NodeCard node={block.media} placeholder />
          <NodeCard node={block.product} placeholder={false} />
        </div>

        {updates ? (
          <div className="wupdates rv">
            <p className="wupdates__label">{updates.label}</p>

            {articles && articles.length ? (
              /*
                不要给这个 div 加 .feed —— .feed 和 .row:first-child 都会 counter-reset: feed，
                两层 reset 会让序号变成 01 / 01 / 02（第一行在自己身上的新计数器里加，
                后面几行加在外层那个没被加过的计数器里）。只让 .row:first-child 复位，
                序号才是 01 / 02 / 03。
              */
              <div>
                {articles.map((article) => (
                  /* T25（12-27 老何）：这三行原来是纯文字（点不进详情页）——老何要能点进去，
                     所以改成 <Link> 直进 /articles/<slug>/，行尾补 rowLinkLabel「读 →」
                     （同屏 3 的 .wmethods：a.row + row__go）。 */
                  <Link
                    key={article.slug}
                    className="row"
                    href={`/articles/${article.slug}/`}
                  >
                    <span className="row__date">{formatDate(article.date)}</span>
                    <span className="row__cat">{article.category}</span>
                    <span className="row__title">{article.title}</span>
                    {updates.rowLinkLabel ? (
                      <span className="row__go">{updates.rowLinkLabel}</span>
                    ) : null}
                  </Link>
                ))}
              </div>
            ) : null}

            <Link className="more" href={updates.moreHref}>
              {/* T22：文案里的 {count} 换成全量文章篇数（同 ToolsScreen 的做法，不写死数字） */}
              {updates.moreLabel.replace("{count}", String(totalCount ?? articles?.length ?? ""))}
            </Link>
          </div>
        ) : null}

        {/* T25（12-27 老何）：屏 4 这条「看 AI 内容实验田 →」去掉 → moreLabel / moreHref 留空即整条不渲染 */}
        {block.moreLabel && block.moreHref ? (
          <Link className="more rv" href={block.moreHref}>
            {block.moreLabel}
          </Link>
        ) : null}

        {/* T16：屏 3 底部「起号方法论」——两行都是 <Link>，点进去是文章详情（三级页面）。
            位置在「看家居雷达档案 →」之下、下一屏屏头之上；屏 4 没有 methods 键 → 不渲染。
            行组外层不要加 .feed（道理同上面 .wupdates 里的注释：会多层 counter-reset 变 01/01）。 */}
        {methods?.label && articles && articles.length ? (
          <div className="wmethods rv">
            <p className="wmethods__label">{methods.label}</p>

            <div>
              {articles.map((article) => (
                <Link
                  key={article.slug}
                  className="row"
                  href={`/articles/${article.slug}/`}
                >
                  <span className="row__date">{formatDate(article.date)}</span>
                  <span className="row__cat">{article.category}</span>
                  <span className="row__title">{article.title}</span>
                  {methods.rowGo ? (
                    <span className="row__go">{methods.rowGo}</span>
                  ) : null}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
