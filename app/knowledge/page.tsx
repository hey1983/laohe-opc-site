import type { Metadata } from "next";
import Link from "next/link";
import { getKnowledge, type KnowledgeLibrary } from "@/lib/content";
import { countParts } from "@/lib/countup";

/**
 * /knowledge/ · 家装知识库（ima 上的免费版订阅库）
 *
 * T25（2026-12-27 老何）：ima 发不了付费知识库 → 对外只剩免费版一个库；付费版（299 元 /
 * 87 条 / 工具包 / 案例库）的整套说辞下架。字段仍是 libraries 数组（现在只有一条），
 * 组件不用改：卡样式按 key 分（.kb__lib--free 走朱红顶线）。
 *
 * 内容全在 content/knowledge.yml（getKnowledge 读盘 + 字段校验，缺文件 / 校验不过
 * build 直接炸，不给空壳页）。组件里不写中文正文 —— 页头、数字带、库卡、
 * 怎么用、FAQ、页底，全部读 yml。
 *
 * 口径红线：
 *   · 站上不放收款码、不做站内支付 —— library.joinHref 为空时按钮不做成 <a>，
 *     改渲染纯文字 searchHint（在 ima 搜「…」），沿用 .arc__follownote / .wnode__note
 *     那套等宽小字；有 href 才渲染成链接。同一个 LibCta，只按 href 判断。
 *   · 不再出现价格数字：免费版 ¥0。
 *
 * 层级：h1 页名 → h2 库名 / 小节名 → h3 步骤名。FAQ 用原生 <details>，
 * 默认折叠、键盘可开合，不写 JS。
 */
export async function generateMetadata(): Promise<Metadata> {
  const knowledge = getKnowledge();
  return {
    // 浏览器标题固定「家装知识库」（系统再追加「｜老何OPC」），描述取 lead
    title: "家装知识库",
    description: knowledge.lead,
  };
}

/**
 * 库卡底部按钮：joinHref 为空 = 链接还没拿到 —— 不渲染 <a>，不写假 URL，
 * 改出纯文字 searchHint（在 ima 搜「…」）。有 href 才渲染成链接。
 */
function LibCta({ library }: { library: KnowledgeLibrary }) {
  if (!library.joinHref) {
    return <p className="kb__searchhint">{library.searchHint}</p>;
  }
  return (
    <Link className="btn kb__cta" href={library.joinHref}>
      {library.button}
    </Link>
  );
}

export default function KnowledgePage() {
  const knowledge = getKnowledge();
  const { stats, libraries, relationNote, steps, hook, faq, footer } = knowledge;

  return (
    <main className="kb">
      {/* 页头暗带（方案 B：只有页头是炉黑，正文仍是纸面） */}
      <header className="band skin-kiln tex-grain tex-scan">
        <div className="band__in kb__band">
          <span className="kb__eyebrow">{knowledge.eyebrow}</span>
          <h1 className="kb__title">{knowledge.title}</h1>
          {knowledge.en ? (
            <span className="kb__en" aria-hidden="true">
              {knowledge.en}
            </span>
          ) : null}
          <p className="kb__lead">{knowledge.lead}</p>
        </div>
      </header>

      <div className="kb__inner">
        {/* 数字带：4 格（条数 / 模块 / 表 / 价） */}
        <ul className="kb__stats">
          {stats.map((stat) => {
            const num = countParts(stat.value);
            return (
              <li key={stat.label} className="kb__stat rv">
                <p className="kb__statnum">
                  {num ? (
                    <span
                      data-to={num.to}
                      data-prefix={num.prefix || undefined}
                      data-suffix={num.suffix || undefined}
                      data-final={stat.value}
                    >
                      {stat.value}
                    </span>
                  ) : (
                    stat.value
                  )}
                  {stat.unit ? <small>{stat.unit}</small> : null}
                </p>
                <p className="kb__statlabel">{stat.label}</p>
                {stat.note ? <p className="kb__statnote">{stat.note}</p> : null}
              </li>
            );
          })}
        </ul>

        {/* 库卡：T25 起只有一个库（免费版），通栏一张 */}
        <div className="kb__libs">
          {libraries.map((library) => (
            <article
              key={library.key}
              className={`kb__lib kb__lib--${library.key} rv`}
            >
              <p className="kb__libtag">{library.tag}</p>
              <h2 className="kb__libtitle">{library.title}</h2>
              <p className="kb__imana">{library.imaName}</p>
              <p className="kb__oneline">{library.oneLine}</p>

              <p className="kb__price">
                {library.price}
                {library.priceUnit ? <small>{library.priceUnit}</small> : null}
              </p>

              <ul className="kb__contents">
                {library.contents.map((content) => (
                  <li key={content.label} className="kb__content">
                    <p className="kb__clabel">{content.label}</p>
                    <p className="kb__ctext">{content.text}</p>
                  </li>
                ))}
              </ul>

              <p className="kb__fit">{library.fit}</p>
              <ul className="kb__notes">
                {library.updates ? (
                  <li className="kb__note">{library.updates}</li>
                ) : null}
                {library.license ? (
                  <li className="kb__note">{library.license}</li>
                ) : null}
              </ul>

              <LibCta library={library} />
            </article>
          ))}
        </div>

        {relationNote ? <p className="kb__relation rv">{relationNote}</p> : null}

        {/* 怎么用：两步（加入 / 在里面怎么用） */}
        <section className="kb__sec">
          <h2 className="kb__h2 rv">{steps.title}</h2>
          <ol className="kb__steps">
            {steps.items.map((step) => (
              <li key={step.title} className="kb__step rv">
                <h3 className="kb__steptitle">{step.title}</h3>
                <p className="kb__steptext">{step.text}</p>
              </li>
            ))}
          </ol>
          {steps.note ? <p className="kb__stepnote">{steps.note}</p> : null}
        </section>

        {/* T26（12-27 老何）：钩子 —— 想了解自己的知识库如何搭建 → 来老何的线下训练营（缺键整块不渲染） */}
        {hook?.line && hook?.label && hook?.href ? (
          <section className="kb__sec kb__hook rv">
            <h2 className="kb__h2">{hook.line}</h2>
            {hook.text ? <p className="kb__hooktext">{hook.text}</p> : null}
            <Link className="btn kb__hookbtn" href={hook.href}>
              {hook.label}
            </Link>
          </section>
        ) : null}

        {/* 常见问题：原生 details，默认折叠 */}
        <section className="kb__sec">
          <h2 className="kb__h2 rv">{faq.title}</h2>
          <div className="kb__faq">
            {faq.items.map((item) => (
              <details key={item.q} className="kb__faqitem rv">
                <summary className="kb__q">{item.q}</summary>
                <p className="kb__a">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 页底：一句 + 加微信（href 空则不做成链接） */}
        <section className="kb__footer rv">
          <p className="kb__footline">{footer.line}</p>
          {footer.ctaHref ? (
            <Link className="btn" href={footer.ctaHref}>
              {footer.cta}
            </Link>
          ) : (
            <span className="kb__footcta">{footer.cta}</span>
          )}
          <p className="kb__back">
            <Link href="/" className="tlink">
              ← 回首页
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
