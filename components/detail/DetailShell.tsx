import Link from "next/link";
import type { ReactNode } from "react";
import { Prose } from "./Prose";

/**
 * 详情页外壳：返回 / 角标 / 标题 / 摘要 / 媒体 / 正文。
 *
 * 三类详情页（工具、作品、文章）骨架完全一样，差别只在「角标写什么、meta 行放什么」，
 * 所以抽成一个壳，页面只管把字段传进来。这样老何在后台加一个字段，
 * 三处页面不用各改一遍。
 *
 * 媒体区三条规则：
 *   1. 有 cover 才渲染图，没有就整块不出现（不留灰框 —— 空框比没图更难看）
 *   2. 有 videoFile 走原生 <video>（传到仓库里的 mp4）
 *   3. 有 videoUrl 但没 videoFile，渲染成「去平台看」的外链按钮（B站/视频号/抖音都能放）
 * 这三条互相独立，可以只有图、只有视频、都有、都没有。
 */
export function DetailShell({
  backHref,
  backLabel,
  tag,
  title,
  summary,
  meta,
  source,
  cover,
  videoFile,
  videoUrl,
  videoNote,
  body,
  footer,
}: {
  backHref: string;
  backLabel: string;
  tag?: string;
  title: string;
  summary?: string;
  meta?: Array<{ label: string; value: string }>;
  /** 页头底部的来源声明（T44：文章页统一写「原文首发于微信公众号【源记物语】」，其他详情页不传就不渲染） */
  source?: string;
  cover?: string;
  videoFile?: string;
  videoUrl?: string;
  videoNote?: string;
  body?: string;
  footer?: ReactNode;
}) {
  return (
    <main className="detail">
      {/* 页头暗带（方案 B：只有页头是炉黑，正文仍是纸面） */}
      <header className="band skin-kiln tex-grain tex-scan">
        <div className="band__in detail__band">
          <div className="detail__top">
            <Link href={backHref} className="detail__back">
              ← {backLabel}
            </Link>
            {tag ? <span className="detail__tag">{tag}</span> : null}
          </div>

          <h1 className="detail__title">{title}</h1>
          {summary ? <p className="detail__lead">{summary}</p> : null}

          {meta && meta.length ? (
            <dl className={source ? "detail__meta detail__meta--has-source" : "detail__meta"}>
              {meta.map((item) => (
                <div key={item.label} className="detail__meta-row">
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {source ? <p className="detail__source">{source}</p> : null}
        </div>
      </header>

      <div className="detail__inner">
        {cover ? (
          <figure className="detail__cover rv">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt={title} loading="eager" />
          </figure>
        ) : null}

        {videoFile ? (
          <figure className="detail__video rv">
            <video controls preload="metadata" src={videoFile} playsInline>
              你的浏览器不支持 video 标签，可以直接
              <a href={videoFile}>下载这段视频</a>。
            </video>
            {videoNote ? <figcaption>{videoNote}</figcaption> : null}
          </figure>
        ) : null}

        {!videoFile && videoUrl ? (
          <p className="detail__video-link rv">
            <a href={videoUrl} target="_blank" rel="noopener noreferrer">
              在平台上观看这段视频 →
            </a>
            {videoNote ? <span className="detail__video-note">{videoNote}</span> : null}
          </p>
        ) : null}

        <Prose body={body} />

        {footer ? <div className="detail__foot rv">{footer}</div> : null}

        <p className="detail__end rv">
          <Link href={backHref} className="tlink">
            ← 回到{backLabel}
          </Link>
          <Link href="/" className="tlink">
            回首页
          </Link>
        </p>
      </div>
    </main>
  );
}
