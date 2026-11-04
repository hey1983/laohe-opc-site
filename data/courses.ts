/**
 * 首页第 6 块「课程 4 卡」的数据。
 * 价格与锚点：site-spec §3.8（锚点 #v99 / #v3999 / #v7999 / #v9999 已冻结）。
 * 名称 / 价格 / 交付物：content-plan v1.34 §4 区块 2。
 *
 * ⚠️ 交付物是**两层数据**，别合并、别互相替代：
 *   deliverableShort —— 首页卡第三行。单行 ≤14 汉字，不折行、不加省略号。
 *                        卡片上只有三行（阶数 / 价格 / 一句话交付物），这是 team-lead 裁死的版式。
 *   deliverableFull  —— 完整结业交付物（原表格那一列）。/courses 详情层用，首页不渲染。
 *                        第三阶卖 7999，卖的就是这一整套；为了卡片好看把长版删掉，
 *                        那一阶就只剩价格了。所以长版必须留在数据里。
 *
 * 价格是**定价**不是报价：精确值 99 / 3999 / 7999 / 9999，不写区间、不写「起」。
 * （报价只在 /business，那边写区间；两边方向相反，schema 层也不能统一。）
 */
export type CourseTier = {
  anchor: string;
  name: string;
  price: string;
  /** 首页卡第三行：≤14 汉字短句 */
  deliverableShort: string;
  /** 完整结业交付物原文（/courses 用） */
  deliverableFull: string;
};

export const courseTiers: CourseTier[] = [
  {
    anchor: "v99",
    name: "第一阶 · 引流",
    price: "99",
    deliverableShort: "一条 30 秒成品",
    deliverableFull: "当堂一条 30 秒成品",
  },
  {
    anchor: "v3999",
    name: "第二阶 · 初阶",
    price: "3999",
    deliverableShort: "片子 + 变现方案",
    deliverableFull: "开通的账号 + 一条真实发布出去的片子 + 一页变现方案",
  },
  {
    anchor: "v7999",
    name: "第三阶 · 高阶",
    price: "7999",
    deliverableShort: "作品集 + 30 天排期",
    deliverableFull:
      "作品集 ≥3 条 + 短板诊断前后对比 + 30 天排期表 + 同题限时二创 + 结业答辩",
  },
  {
    anchor: "v9999",
    name: "打包 · 两阶一起",
    price: "9999",
    deliverableShort: "两阶叠加",
    deliverableFull: "上面两套叠加",
  },
];

/**
 * 首页第 7 块「会员一行」= DisclosureProse（content-plan v1.27 §1 区块 6）
 * - 折叠态 ≤20 汉字，375px 不折行；超了会把第 7 块撑成第 8 块
 * - summary 只能用名词性短语：<details> 展开后 summary 文字不变，写「展开看」就是假话
 * - 折叠态没有符号，靠 1px 下划线（design-spec v1.3）
 */
export const memberLine = {
  href: "/member",
  summary: "轻会员 99 元/月 · 三给三不给",
  body: "上完课之后还有一层：每月一次 2 小时直播答疑、资源库按月更新、社群作品互评。也写清了不做哪三件事。",
  more: "完整说明",
} as const;
