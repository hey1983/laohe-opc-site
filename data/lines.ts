import type { Status } from "./site";

/**
 * 首页第 4 块「证据墙」—— 9 条线收敛成 3 张凭证卡。
 * 文案逐字取自 content-plan.md §1 区块 4。
 * 每卡三行事实（线名 + 状态），卡内竖排；375px 下单列、线名竖排（design-spec §6.4）。
 * fact 是每条线的一句话事实，首页卡不渲染（design-spec 375 版式只留线名 + 状态），
 * 留给 /works 用，别在这儿加字。
 */
export type EvidenceLine = {
  name: string;
  fact: string;
  status: Status;
  /** 没有去向就不给 href（content-plan v1.27：已收尾那条的「状态行即完整叙事」，不挂链接） */
  href?: string;
};

export type EvidenceCard = {
  key: "method" | "tech" | "scale";
  label: string;
  title: string;
  sub: string;
  lines: EvidenceLine[];
};

export const evidenceCards: EvidenceCard[] = [
  {
    key: "method",
    label: "方法论凭证",
    title: "能写出来，才算真想过。",
    sub: "三样东西都是完整的，不是大纲，不是草稿。",
    lines: [
      {
        name: "写书",
        fact: "《选择》5 章全稿，讲一个公式：同一个选择，风险和收益谁先来",
        status: "delivered",
        href: "/book",
      },
      {
        name: "AI 实验田",
        fact: "记录我怎么用 AI 干活，包括跑不通的那些",
        status: "running",
        href: "/works/ai-shiyantian",
      },
      {
        name: "AI 培训",
        fact: "四阶课，我是 AI 新媒体这条线的主讲",
        status: "running",
        href: "/courses",
      },
    ],
  },
  {
    key: "tech",
    label: "技术凭证",
    title: "不是会用工具，是能做出工具。",
    sub: "下面三个，都是我一个人加一台机器做出来的。",
    lines: [
      {
        name: "应用开发",
        fact: "户型图转 3D、户型魔方，前后端到建模我自己写",
        status: "running",
        href: "/works/ai-floorplan-3d",
      },
      {
        name: "出海店铺",
        fact: "3 家 TikTok Shop，一个人管选品、上架、内容",
        status: "running",
        href: "/works/chuhai",
      },
      {
        name: "家居雷达",
        fact: "四平台内容分发，同一选题换四种写法",
        status: "running",
        href: "/works/jiaju-leida",
      },
    ],
  },
  {
    key: "scale",
    label: "规模凭证",
    title: "九条线里，有一条是我自己关掉的。",
    sub: "活下来的不算证据。关掉的这条，才是。",
    lines: [
      {
        name: "软装咨询",
        fact: "已收尾：手上两单服务完就退，不接新的",
        status: "closed",
      },
      {
        name: "品牌咨询",
        fact: "品牌全案与陪跑，客户名不公开",
        status: "restricted",
        href: "/works",
      },
      {
        name: "新媒体咨询",
        fact: "企业新媒体陪跑，客户名不公开",
        status: "restricted",
        href: "/works",
      },
    ],
  },
];
