/**
 * 正文渲染：把 content/*.md 的 body（纯文本 + 极简 Markdown）拆成块。
 *
 * 为什么不用 marked / remark：这站的正文只有老何自己写（外加 T20 导入的公众号文章），
 * 用的语法就下面这几种，引一个解析器会带进 HTML 直出（dangerouslySetInnerHTML）的口子 ——
 * 后台能改内容，等于把一个 HTML 注入口开给了 CMS。这里只产出结构化数据，由 React 渲染成节点，
 * 永远不会有字符串被当 HTML 执行。
 *
 * 支持的语法（和 public/admin/config.yml 的 hint 保持一致）：
 *   ## 标题          → h2
 *   ### 标题         → h3
 *   - 列表项          → ul（连续的行合并成一个列表）
 *   1. 列表项         → ol（T10b：连续的有序行合并成一个有序列表；`-` 行后的 `1.` 行另起一块）
 *   > 引用           → blockquote
 *   ---              → 分隔线
 *   ![说明](地址)     → 插图 figure（T20：公众号文章导入；说明可空）
 *   ![a](甲) ![b](乙) → 并排一行（T21：整行由图片组成、多张即并排；只有一张仍按单图）
 *   空行             → 分段
 *   其余             → 段落
 *
 * 行内标记（全站统一，不是 Markdown 语义），在 components/detail/Prose.tsx 里解析并支持嵌套：
 *   *文字*   → 红（强调、结论）
 *   **文字** → 青（机器在干的事）
 *   __文字__ → 黑粗（T20：公众号原文的加粗，只是加粗，不改色）
 *
 * T20 说明：块里保留原始文本（text / items 都是字符串），行内标记留给 Prose 递归解析 ——
 * 公众号文章里「加粗里面一段标红」很常见，扁平的 spans 表达不了嵌套。
 */

export type Block =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "img"; src: string; alt: string }
  /* T21：一行写多张 `![](a) ![](b) ![](c)` → 并排一行（公众号原文就是 flex 并排的几张图） */
  | { type: "row"; items: Array<{ src: string; alt: string }> }
  | { type: "hr" };

/** 正文 → 块数组 */
export function parseBody(body: string): Block[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let ordered: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: "p", text: paragraph.join(" ") });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      blocks.push({ type: "ul", items: [...list] });
      list = [];
    }
  };
  /* T10b：有序列表单独一条缓冲 —— `- ` 与 `1. ` 相邻时各自成块，不混进同一个列表 */
  const flushOrdered = () => {
    if (ordered.length) {
      blocks.push({ type: "ol", items: [...ordered] });
      ordered = [];
    }
  };
  const flushAll = () => {
    flushParagraph();
    flushList();
    flushOrdered();
  };

  for (const raw of lines) {
    const line = raw.trim();

    if (!line) {
      flushAll();
      continue;
    }
    /* T20：插图单独成行 `![说明](地址)`，说明可空
       T21：一行里写多张（空格隔开）就是并排一行 —— 整行只能由图片组成，掺了别的字仍按段落走 */
    const imgTokens = [...line.matchAll(/!\[([^\]]*)\]\((\S+?)\)/g)].map((m) => ({ alt: m[1], src: m[2] }));
    if (imgTokens.length && !line.replace(/!\[[^\]]*\]\(\S+?\)/g, "").trim()) {
      flushAll();
      blocks.push(
        imgTokens.length === 1
          ? { type: "img", alt: imgTokens[0].alt, src: imgTokens[0].src }
          : { type: "row", items: imgTokens },
      );
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushAll();
      blocks.push({ type: "hr" });
      continue;
    }
    if (line.startsWith("### ")) {
      flushAll();
      blocks.push({ type: "h3", text: line.slice(4) });
      continue;
    }
    if (line.startsWith("## ")) {
      flushAll();
      blocks.push({ type: "h2", text: line.slice(3) });
      continue;
    }
    if (line.startsWith("> ")) {
      flushAll();
      blocks.push({ type: "quote", text: line.slice(2) });
      continue;
    }
    if (/^[-*] /.test(line)) {
      flushParagraph();
      flushOrdered();
      list.push(line.slice(2));
      continue;
    }
    /* T10b：`1. ` 有序列表（zixun.md / hezuo.md 的「怎么进行」三步） */
    if (/^\d+\.\s/.test(line)) {
      flushParagraph();
      flushList();
      ordered.push(line.replace(/^\d+\.\s+/, ""));
      continue;
    }

    flushList();
    flushOrdered();
    paragraph.push(line);
  }

  flushAll();
  return blocks;
}

/** 纯文本摘要：给 meta description 用，去掉所有标记 */
export function stripMarkup(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/^#{1,3}\s+/gm, "")
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    .replace(/__/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
