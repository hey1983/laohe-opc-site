import Link from "next/link";
import { CopyButton } from "@/components/cta/CopyButton";
import { QrBlock } from "@/components/cta/QrBlock";
import { WeChatTrigger } from "@/components/cta/WeChatTrigger";
import { NumberBar } from "@/components/home/NumberBar";
import { PriceCard } from "@/components/home/PriceCard";
import { StepList } from "@/components/home/StepList";
import { ArticleCard } from "@/components/library/ArticleCard";
import { SectionMark } from "@/components/ui/SectionMark";
import { ArrowIcon } from "@/components/ui/Icons";
import { EvidenceCard } from "@/components/works/EvidenceCard";
import { WorkCard } from "@/components/works/WorkCard";
import { courseTiers, memberLine } from "@/data/courses";
import {
  coursesHead,
  ctaSection,
  evidenceHead,
  hero,
  homeArticles,
  howCallouts,
  howHead,
  libraryHead,
  worksHead,
} from "@/data/home";
import { evidenceCards } from "@/data/lines";
import { site } from "@/data/site";
import { homeWorks } from "@/data/works";

/**
 * 首页 = 8 个内容条目、视觉上 7 个区块，顺序冻结（site-spec §3.1）：
 * 01 Hero（含数字条）｜02 三件硬作品｜03 我怎么干｜04 证据墙 3 卡｜
 * 05 免费内容 3 篇｜06 课程 4 卡 + 07 会员一行｜08 结尾转化区
 * 多一块少一块都不行，会员附在课程块末尾、不独立成节。
 */
export default function HomePage() {
  return (
    <>
      {/* ─── 01 Hero（含数字条）：零图片，靠排版与留白撑 ─── */}
      <section aria-labelledby="hero-h1">
        <div className="container-page">
          <SectionMark n="01" />
        </div>

        <div className="hero">
          <div className="container-page">
            <div className="hero__text">
              <h1 id="hero-h1" className="t-display">
                {hero.h1}
              </h1>
              <p className="t-body hero__sub1">{hero.sub1}</p>
              <p className="t-body hero__sub2">{hero.sub2}</p>

              <div className="hero__ctas">
                <WeChatTrigger>{hero.primaryCta}</WeChatTrigger>
                <Link href={hero.secondaryHref} className="tlink tlink--quiet">
                  {hero.secondaryCta}
                  <ArrowIcon size={12} />
                </Link>
              </div>

              <p className="t-caption hero__aux">{hero.aux}</p>
            </div>
          </div>

          <div className="container-page">
            <div className="hero__bar">
              <NumberBar items={hero.numbers} />
            </div>
            <p className="t-caption numbar__foot">{hero.numbersNote}</p>
          </div>
        </div>
      </section>

      {/* ─── 02 三件硬作品：2 大 1 宽，无图也能看 ─── */}
      <section aria-labelledby="works-h2">
        <div className="container-page">
          <SectionMark n="02" />
        </div>
        <div className="container-page sec">
          <h2 id="works-h2" className="t-h2">
            {worksHead.h2}
          </h2>
          <ul className="works-grid">
            {homeWorks.map((work) => (
              <li key={work.href}>
                <WorkCard work={work} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── 03 我怎么干（id="how"，全站方法论内部链接落这个锚点） ─── */}
      <section id="how" aria-labelledby="how-h2">
        <div className="container-page">
          <SectionMark n="03" />
        </div>
        <div className="container-page sec">
          <h2 id="how-h2" className="t-h2">
            {howHead.h2}
          </h2>
          <p className="t-body lead">{howHead.lead}</p>

          <StepList />

          <aside className="callout callout--warn">
            <p>
              <span className="callout__prefix">【先说代价】</span>
              {howCallouts.cost[0]}
            </p>
            <p>{howCallouts.cost[1]}</p>
          </aside>

          <aside className="callout callout--note">
            <p>
              <span className="callout__prefix">【再给省时】</span>
              {howCallouts.save[0]}
            </p>
            <p className="t-caption">{howCallouts.save[1]}</p>
          </aside>

          <p className="t-body how__summary">{howCallouts.summary}</p>
          <p className="how__link">
            <Link href={howCallouts.summaryHref} className="tlink tlink--quiet">
              {howCallouts.summaryLink}
              <ArrowIcon size={12} />
            </Link>
          </p>
        </div>
      </section>

      {/* ─── 04 证据墙 3 卡：9 条线收敛成一套方法 ─── */}
      <section aria-labelledby="evidence-h2">
        <div className="container-page">
          <SectionMark n="04" />
        </div>
        <div className="container-page sec">
          <h2 id="evidence-h2" className="t-h2">
            {evidenceHead.h2}
          </h2>
          <p className="t-body lead">{evidenceHead.lead}</p>

          <ul className="ev-grid">
            {evidenceCards.map((card) => (
              <li key={card.key}>
                <EvidenceCard card={card} />
              </li>
            ))}
          </ul>

          <p className="t-body ev-foot">{evidenceHead.foot}</p>
        </div>
      </section>

      {/* ─── 05 免费内容 3 篇：全页唯一用 1px 灰线顶线的块，刻意做轻 ─── */}
      <section aria-labelledby="library-h2">
        <div className="container-page">
          <SectionMark n="05" />
        </div>
        <div className="container-page sec">
          <div className="lib-head">
            <h2 id="library-h2" className="t-h2">
              {libraryHead.h2}
            </h2>
            <Link
              href={libraryHead.moreHref}
              className="tlink tlink--quiet lib-head__more"
            >
              {libraryHead.more}
              <ArrowIcon size={12} />
            </Link>
          </div>
          <p className="t-body lead">{libraryHead.lead}</p>

          <ul className="art-grid">
            {homeArticles.map((article) => (
              <li key={article.href}>
                <ArticleCard article={article} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── 06 课程 4 卡 + 07 会员一行（会员附在课程块末尾，不独立成节） ─── */}
      <section aria-labelledby="courses-h2">
        <div className="container-page">
          <SectionMark n="06" />
        </div>
        <div className="container-page sec">
          <h2 id="courses-h2" className="t-h2">
            {coursesHead.h2}
          </h2>
          <p className="t-body lead">{coursesHead.lead}</p>

          <ul className="price-grid">
            {courseTiers.map((tier) => (
              <li key={tier.anchor}>
                <PriceCard tier={tier} />
              </li>
            ))}
          </ul>
        </div>

        <div className="container-page">
          <SectionMark n="07" />
        </div>
        <div className="container-page">
          {/* 正文里唯一允许折叠的块：原生 <details>，0 JS；summary 是名词短语，展开后不变 */}
          <details className="member">
            <summary>{memberLine.summary}</summary>
            <div className="member__body">
              <p className="t-sm">{memberLine.body}</p>
              <p className="member__more">
                <Link href={memberLine.href} className="tlink tlink--quiet">
                  {memberLine.more}
                  <ArrowIcon size={12} />
                </Link>
              </p>
            </div>
          </details>
        </div>
      </section>

      {/* ─── 08 结尾转化区：全站唯一内嵌二维码的地方 ─── */}
      <section aria-labelledby="cta-h2">
        <div className="container-page">
          <SectionMark n="08" />
        </div>
        <div className="container-page sec">
          <div className="cta-end">
            <h2 id="cta-h2" className="t-h2">
              <span className="cta-end__line">{ctaSection.h2Line1}</span>
              <span className="cta-end__line">{ctaSection.h2Line2}</span>
            </h2>
            <p className="t-sm cta-end__sub">{ctaSection.sub}</p>

            <div className="cta-end__btn">
              <WeChatTrigger>{ctaSection.primaryCta}</WeChatTrigger>
            </div>

            <div className="cta-end__qr">
              <QrBlock
                src={site.qrSrc}
                alt={site.qrAlt}
                size="sm"
                emptyNote="二维码待补"
              />
            </div>

            <div className="cta-end__wx">
              <span className="cta-end__wxtext" id="end-wechat">
                {ctaSection.wechatLabel} {site.wechat}
              </span>
              <CopyButton
                text={site.wechat}
                selectId="end-wechat"
                label="复制"
              />
            </div>

            <p className="cta-end__more">
              <Link href={ctaSection.secondaryHref} className="tlink tlink--quiet">
                {ctaSection.secondaryCta}
                <ArrowIcon size={12} />
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
