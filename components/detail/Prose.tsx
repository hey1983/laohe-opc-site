import { Fragment } from "react";
import { parseBody, type Inline } from "@/lib/markdown";

/**
 * 行内标记 → 节点。
 *
 * 全站约定：*红* = 判断/结论，**青** = 机器在干的事。
 * 不用 <em>/<strong> 的默认样式，是因为要跟站内其它地方（首屏、架构屏）完全一致 ——
 * 红色只做强调、青色只做「AI 干的部分」，两处颜色值统一收在 swiss.css 的 .prose__red / .prose__cyan。
 */
function Spans({ spans }: { spans: Inline[] }) {
  return (
    <>
      {spans.map((span, index) => {
        if (span.kind === "red") {
          return (
            <span key={index} className="prose__red">
              {span.text}
            </span>
          );
        }
        if (span.kind === "cyan") {
          return (
            <span key={index} className="prose__cyan">
              {span.text}
            </span>
          );
        }
        return <Fragment key={index}>{span.text}</Fragment>;
      })}
    </>
  );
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
              <h2 key={index} className="prose__h2">
                <Spans spans={block.spans} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={index} className="prose__h3">
                <Spans spans={block.spans} />
              </h3>
            );
          case "ul":
            return (
              <ul key={index} className="prose__ul">
                {block.items.map((item, i) => (
                  <li key={i}>
                    <Spans spans={item} />
                  </li>
                ))}
              </ul>
            );
          case "quote":
            return (
              <blockquote key={index} className="prose__quote">
                <Spans spans={block.spans} />
              </blockquote>
            );
          case "hr":
            return <hr key={index} className="prose__hr" />;
          default:
            return (
              <p key={index} className="prose__p">
                <Spans spans={block.spans} />
              </p>
            );
        }
      })}
    </div>
  );
}
