import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type {
  ArcArticles,
  ArcCta,
  ArcFocus,
  ArcFollow,
  ArcNext,
  ArcShots,
  ArcStat,
  ArcTimeline,
  ArcWorks,
  Article,
  Cta,
  Training,
  TrainingSyllabus,
} from "@/lib/content";
import { Shot } from "./Shot";
import { countParts } from "@/lib/countup";

/**
 * 档案页共用壳（2026-12-21 三独立页改版）
 *
 * 三个页面共用这一套：/laohe-jiaju/（账号 01 家居雷达）、/shiyantian/（账号 02 AI 内容实验田）、
 * /xunlianying/（产品 01 线下训练营）。页面只负责把各自不同的块（时间线 / 内容方向 /
 * 文章行 / 相关作品 / 对应产品 / 课程 + 正文）作为 children 塞进来。
 *
 * 版式规则（老何定稿：一眼看出是「一个对象的档案」，有节奏、有大图、不像纯文字）：
 *   · 页头：← 返回 / eyebrow 两行 / h1 / en / lead / status（红框小标签）
 *   · 数字带：4 格横排，长值按字符数降档，格间 1px 细线，上下通栏横线
 *   · 图区：按 items 数量 4/3/2 列；src 空由 Shot 渲染占位框
 *   · T33（12-27 老何）：数字带之后先出「这个账号是什么」（intro），再出图区和后面的块 ——
 *     先讲清账号是什么情况，才轮到起号过程
 *   · 所有有标题的 section 用 CSS 计数器自动编号（01 / 02 / 03…，等宽朱红小字，aria-hidden）
 *   · 任何块为空 / 缺省 → 整块不渲染（不出空标题、不出空横线）
 *
 * 层级：h1 页名 → h2 各 section → h3 条目 / 课程名。
 */

type ArticleRow = Article & { slug: string };

function formatDate(iso: string): string {
  return iso.replace(/-/g, ".");
}

/** 带编号的一节：h2 前挂 CSS 计数器（.arc__num::before），desc 可选 */
export function ArcSection({
  heading,
  desc,
  children,
}: {
  heading: string;
  desc?: string;
  children: ReactNode;
}) {
  return (
    <section className="arc__sec rv">
      <h2 className="arc__h2">
        <span className="arc__num" aria-hidden="true" />
        {heading}
      </h2>
      {desc ? <p className="arc__secdesc">{desc}</p> : null}
      {children}
    </section>
  );
}

/** 数字带：长值（2026.02.04 这种）按字符数降档，免得在 4 格里溢出 */
function statSize(value: string): string {
  const len = value.replace(/\s/g, "").length;
  if (len >= 7) return " arc__statval--long";
  if (len >= 5) return " arc__statval--mid";
  return "";
}

function ArcStats({ stats }: { stats: ArcStat[] }) {
  if (!stats.length) return null;
  return (
    <ul className="arc__stats">
      {stats.map((stat) => {
        // 能滚的数字才挂 data-to；日期 / 编号 / 文字原样输出（SSR 看到的始终是终值）
        const num = countParts(stat.value);
        return (
          <li key={stat.label} className="arc__stat rv">
            <p className={`arc__statval${statSize(stat.value)}`}>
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
            <p className="arc__statlabel">{stat.label}</p>
            {stat.note ? <p className="arc__statnote">{stat.note}</p> : null}
          </li>
        );
      })}
    </ul>
  );
}

/** 图区：section 标题 + 网格（4 张 → 4 列 / 3 张 → 3 列 / 2 张 → 2 列）；空 src 走占位框。
 *  含 9:16 竖海报时加 `--tall` 限定网格列宽（steam.css §12）：海报并排限宽，不让竖图撑满整屏。 */
export function ArcShotsBlock({ shots }: { shots: ArcShots }) {
  if (!shots.items?.length) return null;
  const cols = Math.min(Math.max(shots.items.length, 2), 4);
  const hasTall = shots.items.some((item) => item.ratio === "9:16");
  return (
    <ArcSection heading={shots.heading} desc={shots.desc}>
      <div className={`arc__shots arc__shots--${cols}${hasTall ? " arc__shots--tall" : ""}`}>
        {shots.items.map((item, index) => (
          <div
            key={`${item.label}-${index}`}
            className={`arc__shot${item.ratio === "9:16" ? " arc__shot--tall" : ""} rv`}
          >
            <Shot
              src={item.src}
              alt={item.caption || item.label}
              ratio={item.ratio}
              label={item.label}
              caption={item.caption}
            />
          </div>
        ))}
      </div>
    </ArcSection>
  );
}

/** 时间线：date 左 120px（等宽灰）/ title + desc 右；date 是自由文本原样输出 */
export function ArcTimelineBlock({ timeline }: { timeline: ArcTimeline }) {
  if (!timeline.items?.length) return null;
  return (
    <ArcSection heading={timeline.heading} desc={timeline.desc}>
      <ol className="stl">
        {timeline.items.map((item) => (
          <li key={`${item.date}|${item.title}`} className="stl__item rv">
            <span className="stl__date">{item.date}</span>
            <div className="stl__main">
              <h3 className="stl__title">{item.title}</h3>
              <p className="stl__desc">{item.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </ArcSection>
  );
}

/** 内容方向：朱红短横线点清单 */
/** 内容方向 / 过程块：导语（可选）→ 箭头列表 → 跳转入口（可选，去 /tools/ /knowledge/ 这种）
 *  → 钩子（可选，去 /xunlianying/）。T37（12-27 老何）：家居雷达的「一个人 + AI」要讲协作过程、
 *  亮 skills 与知识库、再挂一个训练营钩子。 */
export function ArcFocusBlock({ focus }: { focus: ArcFocus }) {
  if (!focus.items?.length) return null;
  const hook = focus.hook;
  return (
    <ArcSection heading={focus.heading} desc={focus.desc}>
      <ul className="arc__focus">
        {focus.items.map((item) => (
          <li key={item} className="rv">
            {item}
          </li>
        ))}
      </ul>
      {focus.links?.length ? (
        <ul className="arc__focuslinks">
          {focus.links.map((link) => (
            <li key={link.href}>
              <Link className="arc__focuslink rv" href={link.href}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {hook?.line && hook?.label && hook?.href ? (
        <aside className="arc__hook rv">
          <h3 className="arc__hookline">{hook.line}</h3>
          {hook.text ? <p className="arc__hooktext">{hook.text}</p> : null}
          <Link className="btn arc__hookbtn" href={hook.href}>
            {hook.label}
          </Link>
        </aside>
      ) : null}
    </ArcSection>
  );
}

/** 相关作品：整行可点，落作品详情页 */
export function ArcWorksList({ works }: { works: ArcWorks }) {
  if (!works.items?.length) return null;
  return (
    <ArcSection heading={works.heading} desc={works.desc}>
      <ul className="arcworks">
        {works.items.map((item) => (
          <li key={item.href} className="arcworks__item rv">
            <Link href={item.href} className="arcworks__link">
              <span className="arcworks__title">{item.title}</span>
              <span className="arcworks__go">{item.linkLabel}</span>
              <span className="arcworks__sum">{item.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </ArcSection>
  );
}

/** 对应产品 / 对应训练营：一条通栏细框条（不是大卡）。href 有值整条可点，空则只出文字 */
export function ArcNextBar({ next }: { next: ArcNext }) {
  if (!next?.name) return null;
  const inner = (
    <>
      <div className="arcnext__main">
        <span className="arcnext__kind">{next.kind}</span>
        <p className="arcnext__name">{next.name}</p>
        <p className="arcnext__text">{next.text}</p>
      </div>
      <div className="arcnext__side">
        {next.status ? <span className="arcnext__status">{next.status}</span> : null}
        {next.linkLabel ? (
          next.href ? (
            <span className="arcnext__link">{next.linkLabel}</span>
          ) : (
            <span className="arcnext__lbl">{next.linkLabel}</span>
          )
        ) : null}
      </div>
    </>
  );

  return next.href ? (
    <Link href={next.href} className="arcnext arcnext--link rv">
      {inner}
    </Link>
  ) : (
    <div className="arcnext rv">{inner}</div>
  );
}

/** 关注条：ctaHref 有值 → 链接；空 → searchNote 纯文字小字；两者都空 → 整块不渲染 */
export function ArcFollowNote({ follow }: { follow?: ArcFollow }) {
  if (!follow) return null;
  if (follow.ctaHref && follow.ctaLabel) {
    return (
      <p className="arc__followrow rv">
        <Link className="arc__followlink" href={follow.ctaHref}>
          {follow.ctaLabel}
        </Link>
      </p>
    );
  }
  if (follow.searchNote) {
    return <p className="arc__followrow arc__follownote rv">{follow.searchNote}</p>;
  }
  return null;
}

/** 细框小标签横排（实验田的「持续更新 / 文 + 视频 / 站内免费读」） */
export function ArcChips({ chips }: { chips?: string[] }) {
  if (!chips?.length) return null;
  return (
    <ul className="arc__chips rv">
      {chips.map((chip) => (
        <li key={chip} className="arc__chip">
          {chip}
        </li>
      ))}
    </ul>
  );
}

/** 介绍块：role 等宽小字 → body 段落（限宽 34em）→ chips。
 *  T33（12-27 老何）：加 heading（＋可选 desc）——给 heading 就把它包成一节「01 这个账号是什么」，
 *  自己那条顶线/上边距去掉（.arc__intro--inset），放在数字带之后、图区与起号过程之前。 */
export function ArcIntro({
  role,
  body,
  chips,
  heading,
  desc,
}: {
  role?: string;
  body?: string[];
  chips?: string[];
  heading?: string;
  desc?: string;
}) {
  if (!role && !body?.length && !chips?.length) return null;
  const inner = (
    <div className={`arc__intro${heading ? " arc__intro--inset" : ""}`}>
      {role ? <p className="arc__role rv">{role}</p> : null}
      {body?.length ? (
        <div className="arc__body">
          {body.map((line) => (
            <p key={line} className="arc__p rv">
              {line}
            </p>
          ))}
        </div>
      ) : null}
      <ArcChips chips={chips} />
    </div>
  );
  if (!heading) return inner;
  return (
    <ArcSection heading={heading} desc={desc}>
      {inner}
    </ArcSection>
  );
}

/** 在更的内容（仅实验田）：复用 .row 行。不要加 .feed（双层 counter-reset 会让序号变 01/01/02） */
export function ArcArticles({ block, rows }: { block?: ArcArticles; rows: ArticleRow[] }) {
  if (!block) return null;
  return (
    <ArcSection heading={block.heading} desc={block.desc}>
      {rows.length ? (
        <div className="arc__rows">
          {rows.map((article) => (
            <Link key={article.slug} href={`/articles/${article.slug}/`} className="row rv">
              <span className="row__date">{formatDate(article.date)}</span>
              <span className="row__cat">{article.category}</span>
              <span className="row__title">{article.title}</span>
              <span className="row__go">{block.rowLinkLabel}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="arc__empty">{block.emptyText}</p>
      )}
    </ArcSection>
  );
}

/** 训练营信息表：dl 两列（label 等宽小字左列 120px / value 右）。
 *  T24（2026-12-27 老何：「这里删掉」）起 training.yml 不再写 facts → 这里 null 不渲染。 */
export function ArcFacts({ facts }: { facts?: Array<{ label: string; value: string }> }) {
  if (!facts?.length) return null;
  return (
    <dl className="arcfacts">
      {facts.map((fact) => (
        <div key={fact.label} className="arcfacts__row rv">
          <dt className="arcfacts__label">{fact.label}</dt>
          <dd className="arcfacts__value">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** 训练营课程卡：桌面 2 列卡，手机单列。每卡 en 小字 + name + desc + facts 标签行 + status。
 *  T24：加了 img（课程名片海报，3:4 竖图）→ 卡片左侧 132px 缩略图，正文在右（.arccourse--shot）；
 *  img 缺省 → 版面与从前一致（纯文字卡）。 */
export function ArcCourses({ block }: { block: Training["courses"] }) {
  if (!block?.items?.length) return null;
  return (
    <ArcSection heading={block.heading} desc={block.desc}>
      <div className="arccourses">
        {block.items.map((course) => (
          <article
            key={course.name}
            className={course.img ? "arccourse arccourse--shot rv" : "arccourse rv"}
          >
            {course.img ? (
              <figure className="arccourse__shot">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={course.img} alt={`${course.name} 课程名片`} loading="lazy" />
              </figure>
            ) : null}
            <div className="arccourse__body">
              {course.en ? (
                <p className="arccourse__en" aria-hidden="true">
                  {course.en}
                </p>
              ) : null}
              <h3 className="arccourse__name">{course.name}</h3>
              <p className="arccourse__desc">{course.desc}</p>
              {course.facts?.length ? (
                <ul className="arccourse__facts">
                  {course.facts.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
              ) : null}
              {course.status ? <p className="arccourse__status">{course.status}</p> : null}
            </div>
          </article>
        ))}
      </div>
    </ArcSection>
  );
}

/** 课纲（/xunlianying/）：两门课分别学什么。
 *  每门课一组：en 等宽小字 → 宋体课名 → 一句说明；右侧（窄屏下方）逐日表：
 *  等宽 DAY 编号 + 宋体日标题 + 一句说明，细线分行。条目 rv 按同父兄弟 stagger。
 *  heading / items 缺、或每门课都没有 days → 整块不渲染（不出空标题）。 */
export function ArcSyllabus({ syllabus }: { syllabus?: TrainingSyllabus }) {
  const courses = (syllabus?.items ?? []).filter(
    (course) => course?.name && course.days?.length,
  );
  if (!syllabus?.heading || !courses.length) return null;
  return (
    <ArcSection heading={syllabus.heading} desc={syllabus.desc}>
      <div className="arcsyl">
        {courses.map((course) => (
          <div key={course.name} className="arcsyl__course">
            <header className="arcsyl__head rv">
              {course.en ? <p className="arcsyl__en">{course.en}</p> : null}
              <h3 className="arcsyl__name">{course.name}</h3>
              {course.desc ? <p className="arcsyl__desc">{course.desc}</p> : null}
            </header>
            <ol className="arcsyl__days">
              {course.days.map((day, index) => (
                <li key={`${day.day}-${index}`} className="arcsyl__day rv">
                  <span className="arcsyl__dayno">{day.day}</span>
                  <div className="arcsyl__daymain">
                    <h4 className="arcsyl__daytitle">{day.title}</h4>
                    {day.desc ? <p className="arcsyl__daydesc">{day.desc}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </ArcSection>
  );
}

/** 共用壳：页头 → 数字带 → 图区 → children（各页自己的块）→ 收尾 CTA */
export function ArchivePage({
  back,
  eyebrow,
  title,
  en,
  lead,
  status,
  stats,
  shots,
  intro,
  cta,
  children,
}: {
  back: Cta;
  eyebrow: string;
  title: string;
  en?: string;
  lead: string;
  status: string;
  stats?: ArcStat[];
  shots?: ArcShots;
  /** T33：介绍块（「这个账号是什么」）—— 数字带之后、图区之前，先讲清是什么再上图和起号过程 */
  intro?: ReactNode;
  cta: ArcCta;
  children?: ReactNode;
}) {
  return (
    <main className="arc">
      {/* 页头暗带（方案 B：只有页头是炉黑，正文仍是纸面） */}
      <header className="band skin-kiln tex-grain tex-scan">
        <div className="band__in arc__band">
          <div className="arc__top">
            <Link href={back.href} className="arc__back">
              ← {back.label}
            </Link>
          </div>

          <span className="arc__eyebrow" aria-hidden="true">
            {eyebrow.split("\n").map((line, index) => (
              <Fragment key={line}>
                {index > 0 ? <br /> : null}
                {line}
              </Fragment>
            ))}
          </span>

          <h1 className="arc__title">{title}</h1>
          {en ? (
            <span className="arc__en" aria-hidden="true">
              {en}
            </span>
          ) : null}
          <p className="arc__lead">{lead}</p>
          {status ? (
            <p className="arc__statusrow">
              <span className="arc__status">{status}</span>
            </p>
          ) : null}
        </div>
      </header>

      <div className="arc__inner">
        {stats && stats.length ? <ArcStats stats={stats} /> : null}
        {intro}
        {shots && shots.items?.length ? <ArcShotsBlock shots={shots} /> : null}

        {children}

        <section className="arc__cta rv">
          <h2 className="arc__ctah2">{cta.heading}</h2>
          <p className="arc__p">{cta.body}</p>
          <div className="arc__actions">
            <Link className="btn" href={cta.primary.href}>
              {cta.primary.label}
            </Link>
            <Link className="tlink" href={cta.secondary.href}>
              {cta.secondary.label}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
