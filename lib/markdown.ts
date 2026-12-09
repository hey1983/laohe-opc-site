/**
 * 正文渲染：把 content/*.md 的 body（纯文本 + 极简 Markdown）拆成块和行内标记。
 *
 * 为什么不用 marked / remark：这站的正文只有老何自己写，用的语法就下面这六种，
 * 引一个解析器会带进 HTML 直出（dangerouslySetInnerHTML）的口子 —— 后台能改内容，
 * 等于把一个 HTML 注入口开给了 CMS。这里只产出结构化数据，由 React 渲染成节点，
 * 永远不会有字符串被当 HTML 执行。
 *
 * 支持的语法（和 public/admin/config.yml 的 hint 保持一致）：
 *   ## 标题          → h2
 *   ### 标题         → h3
 *   - 列表项          → ul（连续的行合并成一个列表）
 *   > 引用           → blockquote
 *   ---              → 分隔线
 *   空行             → 分段
 *   其余             → 段落
 *
 * 行内标记（全站统一，不是 Markdown 语义）：
 *   *文字*   → 红（强调、结论）
 *   **文字** → 青（机器在干的事）
 */

export type InlineKind = "plain" | "red" | "cyan";

export type Inline = { kind: InlineKind; text: string };

export type Block =
  | { type: "h2"; spans: Inline[] }
  | { type: "h3"; spans: Inline[] }
  | { type: "p"; spans: Inline[] }
  | { type: "ul"; items: Inline[][] }
  | { type: "quote"; spans: Inline[] }
  | { type: "hr" };

/**
 * 行内解析：一次扫描，按 * 和 ** 切。
 * 先匹配 ** 再匹配 *，否则「**AI**」会被拆成「*」+「*AI*」+「*」。
 */
export function parseInline(text: string): Inline[] {
  const spans: Inline[] = [];
  let buffer = "";
  let i = 0;

  const flush = () => {
    if (buffer) {
      spans.push({ kind: "plain", text: buffer });
      buffer = "";
    }
  };

  while (i < text.length) {
    const two = text.slice(i, i + 2);
    if (two === "**") {
      const end = text.indexOf("**", i + 2);
      if (end > -1) {
        flush();
        spans.push({ kind: "cyan", text: text.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }
    if (text[i] === "*") {
      const end = text.indexOf("*", i + 1);
      if (end > -1) {
        flush();
        spans.push({ kind: "red", text: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    buffer += text[i];
    i += 1;
  }
  flush();

  return spans.length ? spans : [{ kind: "plain", text: "" }];
}

/** 正文 → 块数组 */
export function parseBody(body: string): Block[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: "p", spans: parseInline(paragraph.join(" ")) });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      blocks.push({ type: "ul", items: list.map((item) => parseInline(item)) });
      list = [];
    }
  };
  const flushAll = () => {
    flushParagraph();
    flushList();
  };

  for (const raw of lines) {
    const line = raw.trim();

    if (!line) {
      flushAll();
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushAll();
      blocks.push({ type: "hr" });
      continue;
    }
    if (line.startsWith("### ")) {
      flushAll();
      blocks.push({ type: "h3", spans: parseInline(line.slice(4)) });
      continue;
    }
    if (line.startsWith("## ")) {
      flushAll();
      blocks.push({ type: "h2", spans: parseInline(line.slice(3)) });
      continue;
    }
    if (line.startsWith("> ")) {
      flushAll();
      blocks.push({ type: "quote", spans: parseInline(line.slice(2)) });
      continue;
    }
    if (/^[-*] /.test(line)) {
      flushParagraph();
      list.push(line.slice(2));
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  flushAll();
  return blocks;
}

/** 纯文本摘要：给 meta description 用，去掉所有标记 */
export function stripMarkup(text: string): string {
  return text.replace(/\*\*/g, "").replace(/\*/g, "").replace(/\s+/g, " ").trim();
}
