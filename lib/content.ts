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
  "hero.identity.photo": "string?",
  "hero.headline.columns": "array",
  "hero.headline.plain": "string",
  "hero.subhead": "string",
  "hero.facts": "array",
  "hero.primaryCta.label": "string",
  "hero.primaryCta.href": "string",
  "hero.seal.mark": "string?",
  "hero.archBar.title": "string",
  "hero.archBar.line": "string",
  "arch.id": "string",
  "arch.title": "string",
  "arch.desc": "array",
  "arch.status": "string",
  "arch.wheels": "array",
  "arch.quote": "string",
  // T11 加、T15 撤：屏 2 底部「看全部作品 →」按钮与 /works/ 列表页已按站主 12-24 指示去掉；
  // 两键保留为可选 string（home.yml 已不写）→ 缺省即通过，不改成必填
  "arch.moreLabel": "string?",
  "arch.moreHref": "string?",
  // 屏 3 · 家装双轮（2026-12 双轮改版新增）
  "houseWheel.id": "string",
  "houseWheel.title": "string",
  "houseWheel.en": "string",
  "houseWheel.desc": "array",
  "houseWheel.status": "string",
  "houseWheel.media.kind": "string",
  "houseWheel.media.name": "string",
  "houseWheel.media.desc": "string",
  "houseWheel.media.facts": "array",
  "houseWheel.media.linkLabel": "string?",
  // linkHref 允许空：空 = 整条链接不渲染（不留一个点不动的「关注」）
  "houseWheel.media.linkHref": "string?",
  "houseWheel.product.kind": "string",
  "houseWheel.product.name": "string",
  "houseWheel.product.desc": "string",
  "houseWheel.product.facts": "array",
  "houseWheel.product.linkLabel": "string?",
  "houseWheel.product.linkHref": "string?",
  // T31（12-27 老何）：底部「看家居雷达档案 →」撤掉（入口已在节点卡里），改为可留空
  "houseWheel.moreLabel": "string?",
  "houseWheel.moreHref": "string?",
  // T16：屏 3 底部「起号方法论」块（行数据＝category=方法论 的文章，页面传进来；这里只放标签）
  "houseWheel.methods.label": "string?",
  "houseWheel.methods.rowGo": "string?",
  // 屏 4 · AI新媒体双轮（比屏 3 多一个 updates：原 feed 屏并进来）
  "aiWheel.id": "string",
  "aiWheel.title": "string",
  "aiWheel.en": "string",
  "aiWheel.desc": "array",
  "aiWheel.status": "string",
  "aiWheel.media.kind": "string",
  "aiWheel.media.name": "string",
  "aiWheel.media.desc": "string",
  "aiWheel.media.facts": "array",
  "aiWheel.media.linkLabel": "string?",
  "aiWheel.media.linkHref": "string?",
  "aiWheel.product.kind": "string",
  "aiWheel.product.name": "string",
  "aiWheel.product.desc": "string",
  "aiWheel.product.facts": "array",
  "aiWheel.product.linkLabel": "string?",
  "aiWheel.product.linkHref": "string?",
  "aiWheel.updates.label": "string",
  "aiWheel.updates.moreLabel": "string",
  "aiWheel.updates.moreHref": "string",
  "aiWheel.updates.rowLinkLabel": "string",
  // T27：屏 4 三行手动指定的 slug（按显示顺序）；不填 = 回退「非方法论最新 3 篇」
  "aiWheel.updates.slugs": "array?",
  // T25（12-27 老何）：屏 4 底部「看 AI 内容实验田 →」去掉 → 两键可为空（空 = 组件不渲染这条链接）
  "aiWheel.moreLabel": "string?",
  "aiWheel.moreHref": "string?",
  // 屏 5 · 开源的其他产物
  "tools.title": "string",
  "tools.desc": "string",
  "tools.moreLabel": "string",
  "tools.moreHref": "string",
  "tools.cardLinkLabel": "string",
  "tools.knowledge.tag": "string",
  "tools.knowledge.title": "string",
  "tools.knowledge.desc": "string",
  "tools.knowledge.status": "string",
  "tools.knowledge.linkLabel": "string",
  // T25：通栏卡左侧配图（同套 riso 插画）。可选：留空 = 卡片不出图，版式不变
  "tools.knowledge.img": "string?",
  // T26：钩子行「想了解自己的知识库怎么搭？来老何的线下训练营 →」（两键都填才渲染）
  "tools.knowledge.hookLabel": "string?",
  "tools.knowledge.hookHref": "string?",
  // href 允许空：空 = 只渲染 linkLabel 纯文字，不渲染成链接
  "tools.knowledge.href": "string?",
  // 屏 6 · 我的其他交付
  "services.title": "string",
  "services.desc": "array",
  "services.moreLabel": "string",
  "services.moreHref": "string",
  "services.cards": "array",
  "quote.lines": "array",
  "quote.signature": "string",
  // T26：最后一行走朱红（老何：金句第二行做成一排 + 红字）
  "quote.redLast": "boolean?",
  // T11：金句屏的「关于老何 →」→ /about/
  "quote.aboutLabel": "string?",
  "quote.aboutHref": "string?",
  "quote.wechatCard.id": "string",
  "quote.wechatCard.caption": "string",
  "quote.wechatCard.wechatIdLabel": "string",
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
  // 分组（决策链 / 生产线 / 流水线工具）：填了才会出现在首页第 3 屏。
  // 旧的三个工具不填，仍留在 /tools/ 列表里，不覆盖、不删除。
  group: "string?",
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
  // 详情页顶部封面图（/uploads/xxx）。可选：老何的图后给，留空 = DetailShell 整块不渲染封面。
  cover: "string?",
};

/**
 * 账号档案字段清单（content/accounts/*.yml，两个账号各一页：/laohe-jiaju/、/shiyantian/）。
 *
 * 同 HOME_SPEC 只认「根往下按点取」—— stats[] / shots.items[] / timeline.items[] /
 * focus.items[] / works.items[] 等数组项字段不在这里校验，靠 Account 类型 + 后台字段定义兜。
 * 两个账号有的块不一样（实验田没有 stats / timeline）→ 除必填项外一律 "?"；
 * 缺字段 / 空块在组件里整块不渲染（不出空标题、不出空横线）。
 */
const ACCOUNT_SPEC: Record<string, Rule> = {
  slug: "string",
  eyebrow: "string",
  title: "string",
  en: "string?",
  lead: "string",
  status: "string",
  "back.label": "string",
  "back.href": "string",
  "meta.title": "string",
  "meta.description": "string",
  stats: "array?",
  "shots.heading": "string?",
  "shots.desc": "string?",
  "shots.items": "array?",
  // T33：介绍块的节标题（「这个账号是什么」）＋一行说明；两键都可缺 → 缺了就不带标题直接出正文
  "about.heading": "string?",
  "about.desc": "string?",
  role: "string?",
  body: "array?",
  chips: "array?",
  "timeline.heading": "string?",
  "timeline.desc": "string?",
  "timeline.items": "array?",
  "focus.heading": "string?",
  "focus.desc": "string?",
  // T37：focus 块里两个跳转（skills / 知识库）＋ 训练营钩子；都可缺
  "focus.links": "array?",
  "focus.hook.line": "string?",
  "focus.hook.text": "string?",
  "focus.hook.label": "string?",
  "focus.hook.href": "string?",
  "focus.items": "array?",
  "articles.heading": "string?",
  "articles.desc": "string?",
  "articles.rowLinkLabel": "string?",
  "articles.emptyText": "string?",
  "works.heading": "string?",
  "works.desc": "string?",
  "works.items": "array?",
  // 「对应产品 / 对应训练营」小条：href 为空只出文字，不做成死链
  "next.kind": "string?",
  "next.name": "string?",
  "next.text": "string?",
  "next.status": "string?",
  "next.href": "string?",
  "next.linkLabel": "string?",
  // 关注条：ctaHref 空 → 出 searchNote 纯文字；两者都空 → 整块不渲染
  "follow.ctaLabel": "string?",
  "follow.ctaHref": "string?",
  "follow.searchNote": "string?",
  "cta.heading": "string",
  "cta.body": "string",
  "cta.primary.label": "string",
  "cta.primary.href": "string",
  "cta.secondary.label": "string",
  "cta.secondary.href": "string",
};

/**
 * 线下训练营页字段清单（content/training.yml，整份是数据没有 frontmatter）。
 * 正文不在这里：/xunlianying/ 直接复用 content/cooperation/gongzuofang.md 的 body。
 * facts[] / courses.items[] 的项内字段不逐项校验（Account 同款约定）。
 */
const TRAINING_SPEC: Record<string, Rule> = {
  slug: "string",
  eyebrow: "string",
  title: "string",
  en: "string?",
  lead: "string",
  status: "string",
  "back.label": "string",
  "back.href": "string",
  "meta.title": "string",
  "meta.description": "string",
  stats: "array",
  // T23：图区（现场与物料）整块撤掉，heading 改可选 —— 以后重新加回 shots 也不会因为缺它挂 build
  "shots.heading": "string?",
  "shots.desc": "string?",
  "shots.items": "array?",
  // T24：信息表整块删掉（老何：「这里删掉」）→ 改可选，删了不会挂 build
  facts: "array?",
  "courses.heading": "string",
  "courses.desc": "string?",
  "courses.items": "array",
  // 课纲（可选块）：缺 heading / items 时组件整块不渲染，所以全部放 "?"，别因为还没写就让 build 挂
  "syllabus.heading": "string?",
  "syllabus.desc": "string?",
  "syllabus.items": "array?",
  "cta.heading": "string",
  "cta.body": "string",
  "cta.primary.label": "string",
  "cta.primary.href": "string",
  "cta.secondary.label": "string",
  "cta.secondary.href": "string",
};

/**
 * /knowledge/ 知识库页字段清单（content/knowledge.yml，整份是数据没有 frontmatter）。
 *
 * 和 HOME_SPEC 一样只认根往下按点取的路径 —— stats[] / libraries[] / steps.items[] /
 * faq.items[] 的项内字段不在这里校验，靠 Knowledge 类型 + 后台 config.yml 的字段定义兜。
 * 会留空的（note / priceUnit / relationNote / footer.ctaHref）一律 "string?"，
 * 别因为某个可选字段空着就让 build 失败。
 */
const KNOWLEDGE_SPEC: Record<string, Rule> = {
  eyebrow: "string",
  title: "string",
  en: "string",
  lead: "string",
  stats: "array",
  libraries: "array",
  relationNote: "string?",
  "steps.title": "string",
  "steps.items": "array",
  "steps.note": "string?",
  // T26（12-27 老何）：钩子 —— 想搭自己的知识库 → 线下训练营；三键都可缺，缺则不渲染
  "hook.line": "string?",
  "hook.label": "string?",
  "hook.href": "string?",
  "faq.title": "string",
  "faq.items": "array",
  "footer.line": "string",
  "footer.cta": "string",
  // 留空 = 页底 CTA 不做成链接（只渲染纯文字），不写假链接
  "footer.ctaHref": "string?",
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
 * 屏 3 / 屏 4 的一张节点卡（自媒体轮 或 产品轮）。
 *
 * linkHref 为空 = 整条链接不渲染：宁可不给入口，也不留一个点不动的「关注 →」。
 */
export type WheelNodeCard = {
  kind: string;
  name: string;
  desc: string;
  facts: string[];
  /** 账号主页截图（竖图路径，留空不显示） */
  shot?: string;
  linkLabel: string;
  linkHref: string;
  /** linkHref 为空时显示的一行小字：去哪搜这个账号（例如「在抖音、小红书、视频号、B站 搜「老何的家居雷达」」） */
  searchNote?: string;
};

/**
 * 双轮屏（屏 3 家装双轮 / 屏 4 AI新媒体双轮）的屏级内容。
 *
 * 两屏共用一张节点卡版式，差别只有一处：屏 4 多一个 updates（原「最近在更的
 * 文/视频」整屏并进来），所以 aiWheel 在导出的类型里是 WheelScreenBlock &
 * { updates }。
 */
export type WheelScreenBlock = {
  id: string;
  title: string;
  en: string;
  desc: string[];
  status: string;
  media: WheelNodeCard;
  product: WheelNodeCard;
  /** T31：都可留空（留空 = 底部那条链接整条不渲染） */
  moreLabel?: string;
  moreHref?: string;
};

/** 屏 4 多出来的那条更新流（行数据仍来自 content/articles/，这里只放标签） */
export type WheelUpdates = {
  label: string;
  moreLabel: string;
  moreHref: string;
  rowLinkLabel: string;
  /** T27：屏 4 行数据手动指定的文章 slug（顺序＝显示顺序）；缺省回退「非方法论最新 3 篇」 */
  slugs?: string[];
};

/** T16：屏 3 底部「起号方法论」块（行数据＝category=方法论 的文章，这里只放标签；都可选） */
export type WheelMethods = {
  label?: string;
  rowGo?: string;
};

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
    identity: { name: string; photo?: string; lines: string[] };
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
      /** 标题下面那行小字（2026-12-21 起是四个轮子的名字） */
      line: string;
      aside: string;
      footnote: string;
    };
  };

  /**
   * 屏 2 · 两套双轮驱动（2026-12-21 替换原「十块牌子」部门图）。
   * 一套 = 一个环形图：左节点自媒体，右节点产品/跟学；
   * forward 是上弧（自媒体 → 产品），backward 是下弧（产品 → 自媒体）。
   */
  arch: {
    id: string;
    title: string;
    desc: string[];
    status: string;
    wheels: Array<{
      no: string;
      title: string;
      en: string;
      media: { kind: string; name: string };
      product: { kind: string; name: string };
      forward: string;
      backward: string;
      caption: string;
    }>;
    quote: string;
    /** T11 加、T15 撤：屏 2 底部「看全部作品 →」（组件已不渲染；字段留作可选，home.yml 已删） */
    moreLabel?: string;
    moreHref?: string;
  };

  /** 屏 3 · 家装双轮（2026-12 双轮改版新增；T16 起底部可有 methods 行组） */
  houseWheel: WheelScreenBlock & { methods?: WheelMethods };

  /** 屏 4 · AI新媒体双轮（= 同一张节点卡版式 + updates 更新流） */
  aiWheel: WheelScreenBlock & { updates: WheelUpdates };

  /**
   * 屏 5 · 开源的其他产物。
   * 9 份 Skills 走 content/tools/*.md（按 group 筛），另有一张知识库卡（不是 skill）。
   */
  tools: {
    title: string;
    desc: string;
    moreLabel: string;
    moreHref: string;
    cardLinkLabel: string;
    /** 第 10 张卡：老何的家装知识库。href 为空 = 只渲染 linkLabel 纯文字 */
    knowledge: {
      tag: string;
      title: string;
      desc: string;
      status: string;
      /** T25：通栏卡左侧 3:4 配图，留空不出图 */
      img?: string;
      /** T26：知识库卡里的钩子行（→ 线下训练营），留空不渲染 */
      hookLabel?: string;
      hookHref?: string;
      linkLabel: string;
      href: string;
    };
  };

  services: {
    title: string;
    /** 2026-12 起是两行数组（原来的单句拆成「免费的 / 才开始收钱」两句） */
    desc: string | string[];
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

  quote: {
    lines: string[];
    /** T26：最后一行用朱红（其余仍是白） */
    redLast?: boolean;
    signature: string;
    sealMark: string;
    footerLine: string;
    footerAside: string;
    /** T11：金句屏「关于老何 →」→ /about/（空 = 不渲染） */
    aboutLabel?: string;
    aboutHref?: string;
    /** 原屏 7 的加微信卡片，2026-12-21 并入金句屏 */
    wechatCard: {
      id: string;
      caption: string;
      qrPlaceholder: string;
      wechatIdLabel: string;
      button: string;
      buttonDone: string;
    };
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
  /** 分组：决策链 / 生产线 / 流水线工具。有值的进首页第 3 屏。 */
  group?: string;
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
  /** 详情页封面图，可选；空就走 DetailShell 的「无 cover 整块不渲染」 */
  cover?: string;
};

/* ------------------------------------------------------------------ */
/* /knowledge/ 知识库页（content/knowledge.yml）                        */
/*                                                                     */
/* 两个都长在 ima 上的订阅库：免费版「设计通识」+ 付费版「落地工作台」。  */
/* 站上不放收款码、不做站内支付 —— joinHref 留空 = 按钮渲染成纯文字     */
/* searchHint（在 ima 搜「…」），不写假链接，也不做成死 <a>。           */
/* ------------------------------------------------------------------ */

export type KnowledgeStat = {
  value: string;
  unit: string;
  label: string;
  note?: string;
};

export type KnowledgeLibraryContent = { label: string; text: string };

export type KnowledgeLibrary = {
  /** free / paid（稳定标识，样式按它分主次） */
  key: string;
  tag: string;
  title: string;
  /** ima 里的全名（用户要搜得到，名字得对） */
  imaName: string;
  /** joinHref 为空时显示的搜索提示（纯文字，不做成链接） */
  searchHint: string;
  oneLine: string;
  price: string;
  priceUnit?: string;
  contents: KnowledgeLibraryContent[];
  fit: string;
  updates: string;
  license: string;
  button: string;
  /** 分享/加入链接。留空 = 不渲染 <a>，改出 searchHint 纯文字 */
  joinHref: string;
};

export type KnowledgeStep = { title: string; text: string };
export type KnowledgeFaqItem = { q: string; a: string };

export type Knowledge = {
  eyebrow: string;
  title: string;
  en: string;
  lead: string;
  stats: KnowledgeStat[];
  libraries: KnowledgeLibrary[];
  /** 两卡下方通栏一句（两套互不重复，合起来 117 条…） */
  relationNote?: string;
  steps: { title: string; items: KnowledgeStep[]; note?: string };
  /** T26：想搭自己的知识库 → 线下训练营（钩子块，缺则整块不渲染） */
  hook?: { line?: string; text?: string; label?: string; href?: string };
  faq: { title: string; items: KnowledgeFaqItem[] };
  footer: { line: string; cta: string; ctaHref?: string };
};

/* ------------------------------------------------------------------ */
/* 账号档案 + 训练营（2026-12-21 三独立页改版）                        */
/*                                                                     */
/* /laohe-jiaju/、/shiyantian/ 读 content/accounts/*.yml；             */
/* /xunlianying/ 读 content/training.yml + cooperation/gongzuofang.md  */
/* 的正文。所有可缺块在组件里整块不渲染（不出空标题、不出空横线）。      */
/* ------------------------------------------------------------------ */

/** 数字带一格：value 大号等宽（长值按长度降档），unit 小字，label 中号，note 小字灰 */
export type ArcStat = { value: string; unit?: string; label: string; note?: string };

export type ArcShotItem = {
  label: string;
  /** "3:4" | "4:3" | "16:9" | "1:1" | "9:16"。组件按它撑开占位框 / 裁图，非法值回退 4:3 */
  ratio: string;
  caption?: string;
  /** 空 = 图还没给：Shot 组件渲染占位框把版式位置占住 */
  src?: string;
};

export type ArcShots = { heading: string; desc?: string; items: ArcShotItem[] };

export type ArcTimeline = {
  heading: string;
  desc?: string;
  /** date 是自由文本（"2025.12" / "起号第 5 条" / "开号一个月后"），原样输出不当日期解析 */
  items: Array<{ date: string; title: string; desc: string }>;
};

export type ArcFocus = {
  heading: string;
  /** T37（12-27 老何）：过程那一屏要有一段导语、两个跳转入口、一个训练营钩子 */
  desc?: string;
  items: string[];
  links?: { label: string; href: string }[];
  hook?: { line?: string; text?: string; label?: string; href?: string };
};

export type ArcArticles = {
  heading: string;
  desc?: string;
  rowLinkLabel: string;
  emptyText: string;
};

export type ArcWorks = {
  heading: string;
  desc?: string;
  items: Array<{ title: string; summary: string; href: string; linkLabel: string }>;
};

/** 一条「对应产品 / 对应训练营」小条：href 为空只出文字，不做成死链 */
export type ArcNext = {
  kind: string;
  name: string;
  text: string;
  status: string;
  href?: string;
  linkLabel: string;
};

/** 关注条：ctaHref 为空 → 出 searchNote 纯文字；两者都空 → 整块不渲染 */
export type ArcFollow = { ctaLabel?: string; ctaHref?: string; searchNote?: string };

export type ArcCta = {
  heading: string;
  body: string;
  primary: Cta;
  secondary: Cta;
};

export type Account = {
  slug: string;
  eyebrow: string;
  title: string;
  en?: string;
  lead: string;
  status: string;
  back: Cta;
  meta: { title: string; description: string };
  stats?: ArcStat[];
  shots?: ArcShots;
  /** T33：介绍块的节标题 / 一行说明（heading 缺省 = 介绍块不带标题） */
  about?: { heading?: string; desc?: string };
  role?: string;
  body?: string[];
  chips?: string[];
  timeline?: ArcTimeline;
  focus?: ArcFocus;
  /** 仅实验田有：行数据来自 content/articles/（由页面传入） */
  articles?: ArcArticles;
  works?: ArcWorks;
  next?: ArcNext;
  follow?: ArcFollow;
  cta: ArcCta;
};

export type TrainingCourse = {
  name: string;
  en: string;
  /** T24：课程名片海报（3:4 竖图）。空 → 卡片不出图，版面退回纯文字 */
  img?: string;
  desc: string;
  facts: string[];
  status: string;
};

/** 课纲的一天：day 是自由文本（"DAY 01"），等宽原样输出，不当日期解析 */
export type SyllabusDay = {
  day: string;
  title: string;
  desc?: string;
};

export type SyllabusCourse = {
  name: string;
  en?: string;
  desc?: string;
  days: SyllabusDay[];
};

export type TrainingSyllabus = {
  heading: string;
  desc?: string;
  items: SyllabusCourse[];
};

export type Training = {
  slug: string;
  eyebrow: string;
  title: string;
  en?: string;
  lead: string;
  status: string;
  back: Cta;
  meta: { title: string; description: string };
  stats: ArcStat[];
  shots?: ArcShots;
  /** dl 两列信息表（主讲 / 开班 / 地点 / 时间价格名额）。
   *  T24（2026-12-27 老何：「这里删掉」）起可选：training.yml 里删了就不会渲染。 */
  facts?: Array<{ label: string; value: string }>;
  courses: { heading: string; desc?: string; items: TrainingCourse[] };
  /** 课纲（可选块）：每门课一组 + 逐日条目。空 / 缺 → 组件整块不渲染 */
  syllabus?: TrainingSyllabus;
  cta: ArcCta;
};

/* ------------------------------------------------------------------ */
/* /about/ 关于页（content/about.yml）                                  */
/*                                                                     */
/* 全块可选：任何块缺字段 / 空数组 → 组件整块不渲染（不出空标题、不出空线）。*/
/* 只有 seo + eyebrow + title + lead 是必填（页面头不能空着）。           */
/* ------------------------------------------------------------------ */

export type AboutLine = {
  name: string;
  /** 状态徽标文案（"在跑" / "在服务中" / "已收尾"…），样式按关键词分档 */
  status?: string;
  note?: string;
};

export type About = {
  seo: { title: string; description: string };
  eyebrow: string;
  title: string;
  en?: string;
  lead: string;
  avatar?: string;
  avatarNote?: string;
  intro?: string[];
  lines?: {
    heading: string;
    desc?: string;
    items: AboutLine[];
    footnote?: string;
  };
  timeline?: {
    heading: string;
    desc?: string;
    items: Array<{ date: string; title: string; desc: string }>;
  };
  beliefs?: {
    heading: string;
    desc?: string;
    items: Array<{ lead: string; desc: string }>;
  };
  skills?: {
    heading: string;
    desc?: string;
    canTitle: string;
    cannotTitle: string;
    can?: string[];
    cannot?: string[];
  };
  proofs?: {
    heading: string;
    desc?: string;
    items: Array<{ name: string; note?: string }>;
  };
  nots?: {
    heading: string;
    desc?: string;
    items?: string[];
  };
  contact?: { heading: string; note: string };
  cta?: { primary: Cta; secondary: Cta };
};

/** 关于页字段清单（content/about.yml，整份是数据没有 frontmatter） */
const ABOUT_SPEC: Record<string, Rule> = {
  "seo.title": "string",
  "seo.description": "string",
  eyebrow: "string",
  title: "string",
  en: "string?",
  lead: "string",
  avatar: "string?",
  avatarNote: "string?",
  intro: "array?",
  "lines.heading": "string?",
  "lines.desc": "string?",
  "lines.items": "array?",
  "lines.footnote": "string?",
  "timeline.heading": "string?",
  "timeline.desc": "string?",
  "timeline.items": "array?",
  "beliefs.heading": "string?",
  "beliefs.desc": "string?",
  "beliefs.items": "array?",
  "skills.heading": "string?",
  "skills.desc": "string?",
  "skills.canTitle": "string?",
  "skills.cannotTitle": "string?",
  "skills.can": "array?",
  "skills.cannot": "array?",
  "proofs.heading": "string?",
  "proofs.desc": "string?",
  "proofs.items": "array?",
  "nots.heading": "string?",
  "nots.desc": "string?",
  "nots.items": "array?",
  "contact.heading": "string?",
  "contact.note": "string?",
  "cta.primary.label": "string?",
  "cta.primary.href": "string?",
  "cta.secondary.label": "string?",
  "cta.secondary.href": "string?",
};

/* ------------------------------------------------------------------ */
/* 读取（模块级缓存：一次 build 只读一次盘）                            */
/* ------------------------------------------------------------------ */

let homeCache: Home | null = null;
let siteCache: Site | null = null;
let knowledgeCache: Knowledge | null = null;
let accountCache: Account[] | null = null;
let trainingCache: Training | null = null;
let aboutCache: About | null = null;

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

/**
 * 账号档案集合：content/accounts/*.yml（一个账号一个文件，文件名 = slug）。
 * 读不到目录 / 校验不过直接抛错（build 就炸），按文件名排序输出。
 */
export function getAccounts(): Account[] {
  if (!accountCache) {
    const abs = path.join(CONTENT_ROOT, "accounts");
    if (!fs.existsSync(abs)) {
      throw new Error("[content] 读不到 content/accounts/");
    }
    accountCache = fs
      .readdirSync(abs)
      .filter((f) => f.endsWith(".yml"))
      .sort()
      .map((f) => {
        const data = readYaml<Account>(path.join(abs, f));
        validate(`content/accounts/${f}`, data, ACCOUNT_SPEC);
        return data;
      });
  }
  return accountCache;
}

/** 按 slug 取一份账号档案；取不到直接抛错（页面都显式按名取，不出空壳页） */
export function getAccount(slug: "laohe-jiaju" | "shiyantian"): Account {
  const found = getAccounts().find((a) => a.slug === slug);
  if (!found) throw new Error(`[content] 读不到 content/accounts/${slug}.yml`);
  return found;
}

/**
 * 线下训练营页：content/training.yml 整份是数据（没有 frontmatter）。
 * 读不到 / 校验不过直接抛错（build 就炸）。
 */
export function getTraining(): Training {
  if (!trainingCache) {
    const data = readYaml<Training>(path.join(CONTENT_ROOT, "training.yml"));
    validate("content/training.yml", data, TRAINING_SPEC);
    trainingCache = data;
  }
  return trainingCache;
}

/**
 * /knowledge/ 知识库页。content/knowledge.yml 整份都是数据（没有 frontmatter）。
 * 读不到 / 校验不过直接抛错（build 就炸），不静默降级成一张空壳页。
 */
export function getKnowledge(): Knowledge {
  if (!knowledgeCache) {
    const data = readYaml<Knowledge>(path.join(CONTENT_ROOT, "knowledge.yml"));
    validate("content/knowledge.yml", data, KNOWLEDGE_SPEC);
    knowledgeCache = data;
  }
  return knowledgeCache;
}

/**
 * /about/ 关于页：content/about.yml 整份是数据（没有 frontmatter）。
 * 读不到 / 校验不过直接抛错（build 就炸）；块级缺省由组件整块不渲染。
 */
export function getAbout(): About {
  if (!aboutCache) {
    const data = readYaml<About>(path.join(CONTENT_ROOT, "about.yml"));
    validate("content/about.yml", data, ABOUT_SPEC);
    aboutCache = data;
  }
  return aboutCache;
}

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
  // works / articles / tools / cooperation 的目录页和它们的详情页都已经有真路由了，
  // 不再走占位页，否则 catch-all 会和显式路由抢同一批路径。
  // 2026-12-21 /about/ 已独立成 app/about/page.tsx → 这里清空，占位页不再生成任何页面。
];

/** 首页以外所有站内链接的落点。
 *  详情页（works/xxx、articles/xxx、tools/xxx、cooperation/xxx）已经各自有真路由了，
 *  所以这里只留还没开工的静态页，避免和显式路由抢同一批路径。 */
export function getAllRoutes(): RouteEntry[] {
  return [...STATIC_ROUTES];
}
