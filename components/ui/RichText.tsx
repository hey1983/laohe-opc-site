import type { ReactNode } from "react";

/**
 * 极简行内标记渲染器。
 *
 * 为什么要它：文案在 content/*.yml 里，但有几处需要「同一句话里换样式」——
 *   架构条的数字要红（*10*）、架构格里「AI」要红加粗（**AI**）、
 *   落款行里的微信号要下划线（<b>…</b>）、两行文案要在同一段里断（<br>）。
 *
 * 只支持这三种，不做 Markdown 解析、不引库：
 *   *文字*    → <em>（本页用于红数字）
 *   **文字**  → <b> （本页用于红加粗的 AI）
 *   <b>…</b>  → <b> （落款行原始写法，保持 content/home.yml 不动）
 *   <br>      → 换行
 *
 * 不用 dangerouslySetInnerHTML：内容虽然是自家的，但一旦后台开了口子，
 * 那就是一个注入口。这里走的是 React 节点，字符串永远是字符串。
 */

const INLINE = /\*\*([^*]+)\*\*|\*([^*]+)\*|<b>([^<]*)<\/b>/g;

function parseInline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  INLINE.lastIndex = 0;
  while ((match = INLINE.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const key = `${keyBase}-${i++}`;
    if (match[1] !== undefined) {
      out.push(<b key={key}>{match[1]}</b>);
    } else if (match[2] !== undefined) {
      out.push(<em key={key}>{match[2]}</em>);
    } else {
      out.push(<b key={key}>{match[3]}</b>);
    }
    last = INLINE.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function RichText({ text }: { text: string }) {
  const lines = text.split("<br>");
  return (
    <>
      {lines.map((line, index) => (
        <span key={index} className="rt">
          {index > 0 ? <br /> : null}
          {parseInline(line, `l${index}`)}
        </span>
      ))}
    </>
  );
}

/**
 * 逐字拆开：竖排大字和竖排小字都要「一个字一个块」，不能靠 writing-mode。
 *
 * 连续的拉丁字母/数字合成一块（"AI" 不拆成 A、I 上下摞着），
 * 竖排里它就在那一格里横着读。
 */
export function PerChar({ text }: { text: string }) {
  const chunks: Array<{ text: string; latin: boolean }> = [];
  for (const ch of Array.from(text)) {
    const isLatin = /[A-Za-z0-9]/.test(ch);
    const prev = chunks[chunks.length - 1];
    if (isLatin && prev && prev.latin) {
      prev.text += ch;
    } else {
      chunks.push({ text: ch, latin: isLatin });
    }
  }
  return (
    <>
      {chunks.map((chunk, index) =>
        chunk.text.trim() ? (
          <span key={index}>{chunk.text}</span>
        ) : (
          <span key={index} className="ch-space">
            &nbsp;
          </span>
        ),
      )}
    </>
  );
}
