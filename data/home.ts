/**
 * 首页逐块文案。**一个字都不要改**——所有文字逐字取自 content-plan.md v1.3 §1。
 * 文案有问题找文案侧（字有物），前端不顺手改。
 * 唯一例外：把长段落拆进不同元素（h2 / p）时不改字。
 */

/** 区块 1｜Hero（含数字条）—— content-plan §1 区块 0 + 区块 1 */
export const hero = {
  h1: "我没有团队，我有一套 AI。",
  sub1: "一个人的公司，是能开起来的。",
  sub2: "不是我比谁都能干。是我把每件事拆成两道：我按手印的那道，和机器替我跑的那道。",
  aux: "这是我的工序说明书。不是成功学。",
  // content-plan v1.21：第一章默认不公开，主 CTA 与底部转化区必须一字不差，都是「全稿 PDF」
  primaryCta: "加微信，领《选择》全稿 PDF",
  secondaryCta: "先免费读",
  secondaryHref: "/library",
  // 数字与单位分开存：数字走 mono（tabular-nums），单位走 sans。
  // design-spec §3.2 明确「mono 不用于含中文的内容」——等宽字体没有中文，
  // 回落后宽度与数字不一致，「9 条」里的「条」会明显不对齐。
  numbers: [
    { value: "9", unit: "条", label: "业务线，一个人跑", src: "2026-11 现状" },
    { value: "1", unit: "本", label: "书 · 5 章全稿（《选择》）", src: "截至 2026-04，本地 docx" },
    { value: "1", unit: "个", label: "AI 应用（户型图转 3D）", src: "2026，本地可运行" },
    { value: "3.7", unit: "万+", label: "四平台粉丝合计（精确 37,500）", src: "截至 2026-08-15" },
  ],
  numbersNote: "四个数字都有出处和截止日。没有出处的数字，我不写。",
} as const;

/** 区块 2｜三件硬作品 */
export const worksHead = {
  h2: "三个东西，你自己看。",
} as const;

/** 区块 3｜我怎么干（锚点 id="how"）—— content-plan §1 区块 3 */
export const howHead = {
  h2: "一条内容，七道工序。我只干其中三道。",
  lead: "大多数人用 AI 的方式，是把活整块丢进去，然后花两小时改。我不是。我把活切开，切到每块都能验收。",
} as const;

export type Step = { no: string; name: string; who: string; what: string };

export const steps: Step[] = [
  {
    no: "01",
    name: "找选题",
    who: "[机器搜，人定]",
    what: "机器把全网差评区、评论区的原话捞回来；我定从哪个角度切，切口子的人只能是我",
  },
  {
    no: "02",
    name: "定结构",
    who: "[人]",
    what: "套哪个公式（分情况 / 决策 / 避坑）、钩子放哪一句、留给观众什么清单",
  },
  {
    no: "03",
    name: "写稿",
    who: "[人]",
    what: "判断和说话方式，一个字不外包。机器只做一件事：核参数、查出处",
  },
  {
    no: "04",
    name: "拍",
    who: "[人]",
    what: "出镜只能自己来。这一步机器帮不上，别信谁说他能替",
  },
  {
    no: "05",
    name: "剪",
    who: "[机器干，人按手印]",
    what: "语义切片、去气口、出可编辑的剪映草稿；我调节奏、删废话",
  },
  {
    no: "06",
    name: "四平台改写",
    who: "[机器干，人过一遍]",
    what: "同一份稿改四个平台口径：标题带搜索词、结尾放清单、封面大字直给",
  },
  {
    no: "07",
    name: "复盘",
    who: "[机器出表，人做判断]",
    what: "机器拉四平台数据出报告；我看结论，定下一轮砍什么加什么",
  },
];

/** 先说代价（老何本人原话，必须原样保留）+ 再给省时 */
export const howCallouts = {
  cost: [
    "也有反面。有一次 AI 十秒钟给我一版初稿，我改了两个小时。改完我发现，我不是在用它提效，我是在给它打零工。",
    "后来我才想明白：不是它不聪明，是我给它的活太脏——资料是散的，标准在我脑子里，交付物也没说清。它只能猜，猜得越顺，我改得越久。",
  ],
  save: [
    "有实测的：给视频加水印（A 口播 + B 家装图，图必带来源水印），手工 1 小时以上；把它做成一个可复用的自动化步骤后，30 秒。",
    "来源：AI实验田-进度同步.md",
  ],
  summary:
    "所以我给机器的从来不是一句话，是一个岗位：目标、输入、输出、什么算合格、什么绝对不许碰。",
  summaryLink: "这套东西的七道工序，我拆开写成了免费文章",
  summaryHref: "/library/c/method",
} as const;

/** 区块 4｜证据墙 */
export const evidenceHead = {
  h2: "9 条线，不是 9 个方向。是同一套方法在 9 个地方试。",
  lead: "试成了留着，试不成的我自己会写出来。",
  foot: "三张卡，说的是同一件事：判断在我这儿，执行在机器那儿。九个地方试过，方法只有一个。",
} as const;

/** 区块 5｜免费内容 3 篇 —— content-plan §11 首批选题 1 / 3 / 7 篇 */
export type HomeArticle = {
  href: string;
  categoryLabel: string;
  title: string;
  summary: string;
  /**
   * 实际完成日，形如 "2026-10-12"。
   * 文章还没写完时必须是 null —— **不预填占位日期**：
   * 给一篇不存在的文章盖章日期，等于替空交付物打广告（今天是 2026-11-03，
   * 写死一个 10 月日期在今天看不出问题，等上线推迟就变成假日期）。
   * null 时卡片不渲染日期段，只显示阅读时长；写一篇填一篇。
   */
  date: string | null;
  readingTime: string;
};

export const libraryHead = {
  h2: "不用买的那部分，也在这儿。",
  lead: "我把我吃饭的方法写在明面上。写不出来的，才是课里的事。",
  more: "全部免费内容",
  moreHref: "/library",
} as const;

export const homeArticles: HomeArticle[] = [
  {
    href: "/library/9-steps-behind-a-3min-video",
    // content-plan v1.27：evidence 的中文显示名统一为「证据」，与分类条、articleSection 一字不差
    categoryLabel: "证据",
    title: "一条 3 分半的视频，前面有 9 道工序",
    summary:
      "从客户 brief 到四平台发布，中间哪几道我一个人干，哪几道交给机器，哪一道我返工了两个小时。",
    date: null,
    readingTime: "12 分钟",
  },
  {
    href: "/library/acceptance-criteria-first",
    categoryLabel: "方法论",
    title: "我先写死验收标准，然后才开始讲课",
    summary:
      "六项结业验收物 + 两项一票否决 + 练习占比 79.6% + 关键知识点 ≤6，怎么排出来的",
    date: null,
    readingTime: "10 分钟",
  },
  {
    href: "/library/floorplan-to-3d-room",
    categoryLabel: "工作流",
    title: "我把户型图丢给 AI，它还我一个能转的 3D 房间",
    summary:
      "需求怎么定、数据校验怎么兜、模型为什么选通义和 Kimi、哪一步现在还会错",
    date: null,
    readingTime: "8 分钟",
  },
];

/** 区块 6｜课程 */
export const coursesHead = {
  h2: "4 阶，从 99 元起。",
  lead: "价格从 99 到 9999。区别不在讲多少，在你要交什么。",
} as const;

/** 区块 8｜结尾转化区 —— content-plan §1 区块 7（v1.21 起副句删掉「序」，副 CTA 落 /book 页顶） */
/** 区块 8｜结尾转化区 —— content-plan §1 区块 7（v1.37 大字：承诺与主 CTA 是同一件东西=全稿） */
export const ctaSection = {
  // 断行由结构决定，不由容器宽度决定（content-plan v1.43）：
  // 第 1 行是「前提」，第 2 行是「交付物 + 我给」。这两句本来就是两行，
  // 靠 max-width 去切会在不同的标点处理下漂移（实测悬挂标点会把第二行首字拉上来）。
  h2Line1: "如果你也想一个人开一家公司，",
  h2Line2: "这本书的全稿，我给你。",
  sub: "《选择》的目录现在就能看，不用留邮箱。想拿 5 章全稿 PDF，加微信，我发你。",
  primaryCta: "加微信，领《选择》全稿 PDF",
  secondaryCta: "先看看这本书讲什么",
  secondaryHref: "/book",
  wechatLabel: "微信号",
} as const;

/** 页脚（site-spec §2 Footer 四列 + content-plan §1 三条声明原文） */
export type FooterCol = { title: string; links: { href: string; label: string }[] };

export const footerCols: FooterCol[] = [
  {
    title: "站点",
    links: [
      { href: "/", label: "首页" },
      { href: "/about", label: "关于" },
      { href: "/book", label: "书" },
    ],
  },
  {
    title: "内容",
    links: [
      { href: "/library", label: "免费内容" },
      { href: "/library/c/zhuangxiu", label: "装修决策" },
      { href: "/works", label: "作品" },
    ],
  },
  {
    title: "商业",
    links: [
      { href: "/courses", label: "课程" },
      { href: "/member", label: "会员" },
      { href: "/business", label: "商务合作" },
    ],
  },
];

export const footerStatements = [
  "本站无广告，无返佣链接。",
  "课程不承诺就业与收入。",
  "数据截至 2026-08-15，除非另有标注。",
];
