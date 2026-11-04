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

/** 读一个集合目录，按 order 升序（order 相同按 slug） */
function readCollection<T>(dir: string): Array<T & { slug: string }> {
  const abs = path.join(CONTENT_ROOT, dir);
  if (!fs.existsSync(abs)) return [];

  return fs
    .readdirSync(abs)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data } = parseFrontmatter<T>(path.join(abs, f));
      return { ...data, slug: f.replace(/\.md$/, "") };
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

export type Home = {
  site: { brand: string; brandMark: string; nav: NavItem[] };

  hero: {
    identity: { name: string; lines: string[] };
    headline: { columns: string[]; plain: string };
    subhead: string;
    facts: Array<{ text: string; note: string }>;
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
        right: Array<{ name: string; who: string; variant?: "biz" | "hr" }>;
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
};

export type Work = {
  slug: string;
  title: string;
  metric: string;
  metricNote: string;
  placeholder: string;
  order: number;
  summary: string;
};

export type Article = {
  slug: string;
  title: string;
  date: string;
  category: string;
  order: number;
  excerpt: string;
};

export type Course = {
  slug: string;
  title: string;
  tag: string;
  price: string;
  priceUnit: string;
  summary: string;
  order: number;
  stages: Array<{ name: string; deliverable: string }>;
};

/* ------------------------------------------------------------------ */
/* 读取（模块级缓存：一次 build 只读一次盘）                            */
/* ------------------------------------------------------------------ */

let homeCache: Home | null = null;

export function getHome(): Home {
  if (!homeCache) {
    homeCache = readYaml<Home>(path.join(CONTENT_ROOT, "home.yml"));
  }
  return homeCache;
}

export const getTools = () => readCollection<Tool>("tools");
export const getWorks = () => readCollection<Work>("works");
export const getCourses = () => readCollection<Course>("courses");

/** 文章按日期倒序（同一月按 order），首页只取前三条 */
export function getArticles(): Array<Article & { slug: string }> {
  return readCollection<Article>("articles").sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return (a.order ?? 99) - (b.order ?? 99);
  });
}

/* ------------------------------------------------------------------ */
/* 路由：占位页要把内容里每一条都给出一条可达路径                       */
/* ------------------------------------------------------------------ */

export type RouteEntry = { path: string; title: string };

const STATIC_ROUTES: RouteEntry[] = [
  { path: "works", title: "作品" },
  { path: "articles", title: "文章" },
  { path: "tools", title: "工具" },
  { path: "courses", title: "课程" },
  { path: "about", title: "关于老何" },
];

/** 首页以外所有站内链接的落点。详情页开工后，从这里删掉对应项即可。 */
export function getAllRoutes(): RouteEntry[] {
  return [
    ...STATIC_ROUTES,
    ...getWorks().map((w) => ({ path: `works/${w.slug}`, title: w.title })),
    ...getArticles().map((a) => ({ path: `articles/${a.slug}`, title: a.title })),
    ...getTools().map((t) => ({ path: `tools/${t.slug}`, title: t.title })),
    ...getCourses().map((c) => ({ path: `courses/${c.slug}`, title: c.title })),
  ];
}
