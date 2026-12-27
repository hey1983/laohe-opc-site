import type { ReactNode } from "react";
import { parseBody } from "@/lib/markdown";

/**
 * 行内标记 → 节点。
 *
 * 全站约定：*红* = 判断/结论，**青** = 机器在干的事，__黑粗__ = 只是加粗（T20 公众号原文）。
 * 三种可以嵌套（公众号里常见「加粗里面一段标红」），所以走递归：
 * 每层只剥自己那对定界符，内层再交给认知同一套规则的 renderInline 解析。
 * 不用 <em>/<strong> 的默认样式，是因为要跟站内其它地方（首屏、架构屏）完全一致 ——
 * 红色只做强调、青色只做「AI 干的部分」，三处颜色值统一收在 swiss.css 的 .prose__red / .prose__cyan / .prose__strong。
 */

/** 取从 from 起、第一个成对的 `delim` 结束位置（跳过同名嵌套，例如 **外 *内** 里那个 `*` 不算 `**`）。 */
function findClose(text: string, from: number, delim: string): number {
  let i = from;
  while (i < text.length) {
    if (text.startsWith(delim, i)) {
      // 单星：`**` 属于青色那对，不当作红色闭合
      if (delim === "*" && text.startsWith("**", i)) {
        const skip = findClose(text, i + 2, "**");
        if (skip > -1) {
          i = skip + 2;
          continue;
        }
      }
      if (i > from) return i;
    }
    i += 1;
  }
  return -1;
}

export function renderInline(text: string, depth = 0): ReactNode[] {
  const out: ReactNode[] = [];
  let buf = "";
  let i = 0;
  const flush = () => {
    if (buf) {
      out.push(buf);
      buf = "";
    }
  };

  while (i < text.length) {
    const delim = text.startsWith("**", i) ? "**" : text.startsWith("__", i) ? "__" : text[i] === "*" ? "*" : "";
    if (delim) {
      const end = findClose(text, i + delim.length, delim);
      if (end > -1) {
        flush();
        const inner = renderInline(text.slice(i + delim.length, end), depth + 1);
        const key = `${depth}-${i}`;
        if (delim === "**") out.push(<span key={key} className="prose__cyan">{inner}</span>);
        else if (delim === "__") out.push(<strong key={key} className="prose__strong">{inner}</strong>);
        else out.push(<span key={key} className="prose__red">{inner}</span>);
        i = end + delim.length;
        continue;
      }
    }
    buf += text[i];
    i += 1;
  }
  flush();
  return out;
}

/**
 * 正文。body 为空就整块不渲染 —— 后台新建一条只填了标题时，
 * 详情页不该出现一片空白区，页面自然收短。
 */
export function Prose({ body }: { body?: string }) {
  if (!body || !body.trim()) return null;

  const blocks = parseBody(body);

  return (
    <div className="prose">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "h2":
            return (
              <h2 key={index} className="prose__h2 rv">
                {renderInline(block.text)}
              </h2>
            );
          case "h3":
            return (
              <h3 key={index} className="prose__h3">
                {renderInline(block.text)}
              </h3>
            );
          case "ul":
            return (
              <ul key={index} className="prose__ul rv">
                {block.items.map((item, i) => (
                  <li key={i}>
                    {renderInline(item)}
                  </li>
                ))}
              </ul>
            );
          case "ol":
            /* T10b：`1. ` 有序列表（zixun / hezuo 的「怎么进行」步骤）——版式同 ul，编号交给 CSS */
            return (
              <ol key={index} className="prose__ol rv">
                {block.items.map((item, i) => (
                  <li key={i}>
                    {renderInline(item)}
                  </li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote key={index} className="prose__quote rv">
                {renderInline(block.text)}
              </blockquote>
            );
          case "hr":
            return <hr key={index} className="prose__hr" />;
          case "img":
            /* T20：正文插图（公众号文章导入）。点一下看原图；宽度不超正文栏，太高的图按 92vh 收 */
            return (
              <figure key={index} className="prose__fig">
                <a href={block.src} target="_blank" rel="noopener noreferrer" aria-label="看大图">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={block.src} alt={block.alt} loading="lazy" decoding="async" />
                </a>
              </figure>
            );
          case "row":
            /* T21：并排图（公众号原文是 flex 一排的几张图，别拆成一行一张竖排） */
            return (
              <div key={index} className="prose__row">
                {block.items.map((item, i) => (
                  <figure key={i} className="prose__fig">
                    <a href={item.src} target="_blank" rel="noopener noreferrer" aria-label="看大图">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
                    </a>
                  </figure>
                ))}
              </div>
            );
          default:
            return (
              <p key={index} className="prose__p">
                {renderInline(block.text)}
              </p>
            );
        }
      })}
    </div>
  );
}
