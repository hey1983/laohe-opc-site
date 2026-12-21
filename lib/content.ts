import fs from "node:fs";
import path from "node:path";
import { load as loadYaml } from "js-yaml";

/**
 * 内容层：构建期读 content/ 目录，全部在服务端跑完。
 *
 * 为什么不用 CMS SDK、不写 API：本站是静态导出（output: 'export'），
 * 没有任何运行时；内容在 `next build` 时被读进内存、渲进 HTML。
 * 所以只要改 content/ 里的文件，重新 build 就是新站 —— 这就是 Git-based CMS 的全部机制。
 *
 * 四条约定：
 * 1. 一个文件一个实体，文件名即 slug（articles/seven-steps-to-37k.md → /articles/seven-steps-to-37k/）
 * 2. frontmatter 用 YAML，正文 Markdown；本轮只取 frontmatter（详情页还没开工）
 * 3. 排序一律显式：order 升序，order 相同按 slug；不靠文件系统顺序（跨平台不稳）
 * 4. 读不到文件直接抛错，不静默降级 —— 少一张卡比多一张空卡好
 */

const CONTENT_ROOT = path.join(process.cwd(), "content");

/* ------------------------------------------------------------------ */
/* 工具                                                                */
/* ------------------------------------------------------------------ */

function readFile(file: string): string {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    throw new Error(`[content] 读不到 ${path.relative(process.cwd(), file)}`);
  }
}

/** 读纯 YAML 文件（home.yml 这种整份都是数据的，没有 frontmatter 分界） */
function readYaml<T>(file: string): T {
  const data = loadYaml(readFile(file).replace(/^\uFEFF/, "")) as T;
  if (!data || typeof data !== "object") {
    throw new Error(`[content] ${path.relative(process.cwd(), file)} 不是有效的 YAML 对象`);
  }
  return data;
}

/** 拆 frontmatter：集合里的 .md 必须以 `---` 开头 */
function parseFrontmatter<T>(file: string): { data: T; body: string } {
  const raw = readFile(file).replace(/^\uFEFF/, "");
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) {
    throw new Error(
      `[content] ${path.relative(process.cwd(), file)} 缺少 frontmatter（文件必须以 --- 开头）`,
    );
  }
  const data = loadYaml(match[1]) as T;
  if (!data || typeof data !== "object") {
    throw new Error(
      `[content] ${path.relative(process.cwd(), file)} 的 frontmatter 不是对象`,
    );
  }
  return { data, body: match[2].trim() };
}

/* ------------------------------------------------------------------ */
/* 字段校验                                                            */
/*                                                                     */
/* 后台（public/admin/config.yml）是给人改内容用的，改错了不该等到页面   */
/* 上才发现 —— 缺一个 order 会让排序静默变样，缺一个 title 会让卡片标题  */
/* 空着。所以在这里按字段清单硬校验一次：缺字段 / 类型不对，构建直接失败，*/
/* 报错里带文件名和字段名，不静默降级。                                  */
/*                                                                     */
/* 规则写法（够用就行，不引 zod）：                                      */
/*   "string"        必填字符串                                        */
/*   "string?"       可空（空字符串、null、undefined 都放过）            */
/*   "number"        必填数字                                          */
/*   "boolean"       必填布尔                                          */
/*   "array"         必填非空数组                                       */
/*   "string:red|grey"  必填字符串，且值必须在给定的枚举里               */
/*   "arch.groups"   带点的按路径取，用来校验嵌套段                     */
/* ------------------------------------------------------------------ */

type Rule = string;

const SITE_SPEC: Record<string, Rule> = {
  wechat: "string",
  email: "string?",
  qrSrc: "string?",
  qrAlt: "string",
  domain: "string?",
  title: "string",
  description: "string",
};

/**
 * 首页字段清单。
 *
 * ⚠️ 这套规则只认「根节点往下按点取」的路径，取不到数组元素里面的键。
 * 所以 arch.groups[].rows[].right[].me 这种数组项字段**不在这里校验**，
 * 它靠两处兜：lib/content.ts 里的 Home 类型（编译期）+ 后台 config.yml 的字段定义
 * （保存时不会丢）。要新增数组项字段时，记得三处一起改：
 *   content/home.yml  →  lib/content.ts 的 Home 类型  →  public/admin/config.yml
 */
const HOME_SPEC: Record<string, Rule> = {
  "site.brand": "string",
  "site.brandMark": "string",
  "site.nav": "array",
  "hero.identity.lines": "array",
  "hero.headline.columns": "array",
  "hero.headline.plain": "string",
  "hero.subhead": "string",
  "hero.facts": "array",
  "hero.primaryCta.label": "string",
  "hero.primaryCta.href": "string",
  "hero.seal.mark": "string?",
  "hero.archBar.title": "string",
  "hero.archBar.departments": "string",
  "arch.id": "string",
  "arch.title": "string",
  "arch.groups": "array",
  "arch.staff.columns": "array",
  "tools.title": "string",
  "tools.moreLabel": "string",
  "tools.moreHref": "string",
  "works.title": "string",
  "works.moreHref": "string",
  "feed.title": "string",
  "feed.rowLinkLabel": "string",
  "services.title": "string",
  "services.cards": "array",
  "faq.items": "array",
  "faq.wechatCard.id": "string",
  "faq.wechatCard.title": "array",
  "faq.wechatCard.wechatIdLabel": "string",
  "quote.lines": "array",
  "quote.signature": "string",
  "footer.name": "string",
  "footer.copyright": "string",
};

const TOOL_SPEC: Record<string, Rule> = {
  title: "string",
  typeLabel: "string",
  tone: "string:blue|red",
  placeholder: "string",
  order: "number",
  summary: "string",
  // 下面两个是详情页/缩略图用的，全部可选：老何可以先上文字、图后补，
  // 后台留空就不渲染，不留虚线空框（首页卡片的占位字是另一套逻辑，不受影响）。
  cover: "string?",
  fileUrl: "string?",
};

const WORK_SPEC: Record<string, Rule> = {
  title: "string",
  // 数字是可选的：纯作品卡（只有作品名和一句话）没有可数的东西，空着走另一种版式。
  metric: "string?",
  // 数字出处是可选：首页三张卡按站主要求只留「数字 + 名词 + 一句话」，
  // 没有截止日可标的那张就空着，组件不渲染这一行。
  metricNote: "string?",
  placeholder: "string",
  order: "number",
  summary: "string",
  cover: "string?",
  // 视频两种填法都支持：
  //   videoUrl  外链（B站 / 视频号 / 抖音 / 腾讯云 COS 都行）
  //   videoFile 传到仓库里的 mp4（public/uploads/xxx.mp4，走 <video> 直出）
  videoUrl: "string?",
  videoFile: "string?",
  videoNote: "string?",
};

const ARTICLE_SPEC: Record<string, Rule> = {
  title: "string",
  date: "string",
  category: "string",
  order: "number",
  excerpt: "string?",
  cover: "string?",
};

const COURSE_SPEC: Record<string, Rule> = {
  title: "string",
  tag: "string",
  price: "string",
  priceUnit: "string?",
  summary: "string",
  order: "number",
  stages: "array?",
};

/** 按点路径取值： "hero.headline.plain" → data.hero.headline.plain */
function getPath(data: unknown, key: string): unknown {
  return key
    .split(".")
    .reduce<unknown>(
      (acc, part) => (acc as Record<string, unknown> | undefined)?.[part],
      data,
    );
}

/** 单条规则 → 通过返回 null，不通过返回一句人话 */
function checkRule(value: unknown, rule: Rule): string | null {
  const [rawKind, enumList] = rule.split(":");
  const optional = rawKind.endsWith("?");
  const kind = rawKind.replace("?", "");

  const empty = value === undefined || value === null || value === "";
  if (empty) return optional ? null : `缺字段（应为 ${kind}）`;

  if (kind === "string" && typeof value !== "string") return `应为 string，实际是 ${typeof value}`;
  if (kind === "number" && typeof value !== "number") return `应为 number，实际是 ${typeof value}`;
  if (kind === "boolean" && typeof value !== "boolean") return `应为 boolean，实际是 ${typeof value}`;
  if (kind === "array") {
    if (!Array.isArray(value)) return `应为数组，实际是 ${typeof value}`;
    if (value.length === 0) return "数组是空的";
  }
  if (enumList) {
    const allowed = enumList.split("|");
    if (!allowed.includes(String(value))) {
      return `值 ${JSON.stringify(value)} 不在 ${allowed.join(" / ")} 里`;
    }
  }
  return null;
}

/** 一条不合格就抛，报错里带文件名 + 字段名 + 原因，一次列全不挤牙膏 */
function validate(file: string, data: unknown, spec: Record<string, Rule>): void {
  if (!data || typeof data !== "object") {
    throw new Error(`[content] ${file} 不是对象，没法校验`);
  }
  const bad = Object.entries(spec)
    .map(([key, rule]) => {
      const why = checkRule(getPath(data, key), rule);
      return why ? `${key} —— ${why}` : null;
    })
    .filter((line): line is string => line !== null);

  if (bad.length) {
    throw new Error(`[content] ${file} 字段校验没过：\n  · ${bad.join("\n  · ")}`);
  }
}

/** 读一个集合目录，按 order 升序（order 相同按 slug） */
function readCollection<T>(
  dir: string,
  spec?: Record<string, Rule>,
): Array<T & { slug: string; body: string }> {
  const abs = path.join(CONTENT_ROOT, dir);
  if (!fs.existsSync(abs)) return [];

  return fs
    .readdirSync(abs)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data, body } = parseFrontmatter<T>(path.join(abs, f));
      if (spec) validate(`content/${dir}/${f}`, data, spec);
      return { ...data, slug: f.replace(/\.md$/, ""), body };
    })
    .sort((a, b) => {
      const oa = (a as { order?: number }).order ?? 99;
      const ob = (b as { order?: number }).order ?? 99;
      if (oa !== ob) return oa - ob;
      return a.slug.localeCompare(b.slug);
    });
}

/* ------------------------------------------------------------------ */
/* 类型                                                                */
/* ------------------------------------------------------------------ */

export type NavItem = { label: string; href: string };
export type Cta = { label: string; href: string };

/**
 * 站点设置（content/site.yml）。
 *
 * 为什么这些不是「页面内容」却也在 content/ 里：换微信号、换二维码、换域名
 * 一年要发生好几次，每一次都不该找开发改 .ts 再重新 build。
 * 三个字段允许留空，且留空是有含义的，不是没填：
 *   email  → 页脚不出邮箱这一项
 *   qrSrc  → 二维码位置渲染虚线占位框
 *   domain → 不出 canonical
 */
export type Site = {
  wechat: string;
  email: string;
  qrSrc: string;
  qrAlt: string;
  domain: string;
  title: string;
  description: string;
};

export type Home = {
  site: { brand: string; brandMark: string; nav: NavItem[] };

  hero: {
    identity: { name: string; lines: string[] };
    headline: { columns: string[]; plain: string };
    subhead: string;
    facts: Array<{ text: string; note?: string }>;
    primaryCta: Cta;
    secondaryCta: Cta;
    seal: { mark: string; lines: string[] };
    archBar: {
      title: string;
      note: string;
      link: Cta;
      departments: string;
      aside: string;
      footnote: string;
    };
  };

  arch: {
    id: string;
    title: string;
    desc: string[];
    groups: Array<{
      label: string;
      rows: Array<{
        left: Array<{ name: string; strong?: boolean }>;
        right: Array<{
          name: string;
          who: string;
          /**
           * me: true = 这一格写着老何 → 渲染成红竖条（.rc--me）。
           * v2 新增字段，只加字段、不动文案：视觉语言里红 = 老何的手印与名字，
           * 全屏只有两处（总经理、招聘部）。
           */
          me?: boolean;
          /**
           * @deprecated v1 的字段（"biz" | "hr"），v2 不再影响任何颜色。
           * 保留在类型里只是为了让旧的 home.yml 仍然通过编译；
           * 判断「我的名字在这儿」请用 me，别再用 variant。
           */
          variant?: "biz" | "hr";
        }>;
      }>;
    }>;
    staff: {
      title: string;
      note: string;
      columns: Array<{ key: string; members: string[] }>;
    };
  };

  tools: {
    title: string;
    desc: string;
    moreLabel: string;
    moreHref: string;
    cardLinkLabel: string;
  };
  works: {
    title: string;
    desc: string;
    moreLabel: string;
    moreHref: string;
    cardLinkLabel: string;
  };
  feed: {
    title: string;
    desc: string;
    moreLabel: string;
    moreHref: string;
    rowLinkLabel: string;
  };

  services: {
    title: string;
    desc: string;
    moreLabel: string;
    moreHref: string;
    cards: Array<{
      tag: string;
      tone: "red" | "grey";
      edge: "red" | "black" | "dashed";
      title: string;
      summary: string;
      price: string;
      priceUnit: string;
      priceMono: boolean;
      button: string;
      href: string;
      ghost: boolean;
    }>;
  };

  faq: {
    title: string;
    desc: string;
    items: Array<{ q: string; a: string }>;
    wechatCard: {
      id: string;
      title: string[];
      qrPlaceholder: string;
      wechatIdLabel: string;
      button: string;
      buttonDone: string;
    };
  };

  quote: {
    lines: string[];
    signature: string;
    sealMark: string;
    footerLine: string;
    footerAside: string;
  };

  footer: {
    name: string;
    copyright: string;
    links: Array<{ label: string; href: string }>;
  };
};

export type Tool = {
  slug: string;
  title: string;
  typeLabel: string;
  tone: "blue" | "red";
  placeholder: string;
  order: number;
  summary: string;
  cover?: string;
  fileUrl?: string;
  body?: string;
};

export type Work = {
  slug: string;
  title: string;
  metric?: string;
  metricNote?: string;
  placeholder: string;
  order: number;
  summary: string;
  cover?: string;
  videoUrl?: string;
  videoFile?: string;
  videoNote?: string;
  body?: string;
};

export type Article = {
  slug: string;
  title: string;
  date: string;
  category: string;
  order: number;
  excerpt: string;
  cover?: string;
  body?: string;
};

export type Course = {
  slug: string;
  title: string;
  tag: string;
  price: string;
  priceUnit: string;
  summary: string;
  order: number;
  stages?: Array<{ name: string; deliverable: string }>;
};

/* ------------------------------------------------------------------ */
/* 读取（模块级缓存：一次 build 只读一次盘）                            */
/* ------------------------------------------------------------------ */

let homeCache: Home | null = null;
let siteCache: Site | null = null;

/**
 * 站点设置。空的三个字段在这里兜成空串 ——
 * 后台的 omit_empty_optional_fields 打开后，空值键保存时会被删掉，
 * 到这里就变成 undefined。类型声明是 string，那就补回来，
 * 别让调用方去猜"到底有没有这个键"。
 */
export function getSite(): Site {
  if (!siteCache) {
    const file = "content/site.yml";
    const data = readYaml<Site>(path.join(CONTENT_ROOT, "site.yml"));
    validate(file, data, SITE_SPEC);
    siteCache = {
      wechat: data.wechat,
      email: data.email ?? "",
      qrSrc: data.qrSrc ?? "",
      qrAlt: data.qrAlt,
      domain: data.domain ?? "",
      title: data.title,
      description: data.description,
    };
  }
  return siteCache;
}

export function getHome(): Home {
  if (!homeCache) {
    const data = readYaml<Home>(path.join(CONTENT_ROOT, "home.yml"));
    validate("content/home.yml", data, HOME_SPEC);
    homeCache = data;
  }
  return homeCache;
}

export const getTools = () => readCollection<Tool>("tools", TOOL_SPEC);
export const getWorks = () => readCollection<Work>("works", WORK_SPEC);
export const getCourses = () => readCollection<Course>("cooperation", COURSE_SPEC);

/** 文章按日期倒序（同一月按 order），首页只取前三条 */
export function getArticles(): Array<Article & { slug: string; body: string }> {
  return readCollection<Article>("articles", ARTICLE_SPEC).sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return (a.order ?? 99) - (b.order ?? 99);
  });
}

/* 详情页按 slug 取单条。取不到返回 undefined，页面层自己 notFound()。 */
export const getTool = (slug: string) => getTools().find((t) => t.slug === slug);
export const getWork = (slug: string) => getWorks().find((w) => w.slug === slug);
export const getArticle = (slug: string) => getArticles().find((a) => a.slug === slug);

/* ------------------------------------------------------------------ */
/* 路由：占位页要把内容里每一条都给出一条可达路径                       */
/* ------------------------------------------------------------------ */

export type RouteEntry = { path: string; title: string };

const STATIC_ROUTES: RouteEntry[] = [
  // works / articles / tools 三个目录页和它们的详情页都已经有真路由，
  // 不再走占位页，否则 catch-all 会和显式路由抢同一批路径。
  { path: "cooperation", title: "合作" },
  { path: "about", title: "关于老何" },
];

/** 首页以外所有站内链接的落点。
 *  详情页（works/xxx、articles/xxx、tools/xxx）已经各自有真路由了，
 *  所以这里只留目录页 + 关于页，避免和 [slug] 路由抢同一批路径。 */
export function getAllRoutes(): RouteEntry[] {
  return [
    ...STATIC_ROUTES,
    ...getCourses().map((c) => ({ path: `cooperation/${c.slug}`, title: c.title })),
  ];
}
