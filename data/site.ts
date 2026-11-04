/**
 * 全站唯一可改全局的地方（site-spec §7.3 / §12.2 未决项 2）
 *
 * TODO(素材)：老何还没给的四样真实素材，全部集中在这里，一处改、全站生效。
 *   1. wechat   —— 真实微信号（现在是设计稿里的占位写法 laohe_xxx）
 *   2. email    —— 真实邮箱（现在留空，页脚渲染「邮箱待补」而不是假地址）
 *   3. qrSrc    —— 微信二维码图片路径（现在留空，全站渲染「二维码待补」描边方块）
 *   4. domain   —— 正式域名（metadataBase 用，现在留空）
 * 四样齐了之后：把值填上、二维码文件放 public/wechat/qr-a.png，不再改别的文件。
 */

export const site = {
  brand: "老何",
  brandSuffix: "OPC",
  fullName: "老何的AI内容工作站",

  /** 首页 title / description 逐字取自 content-plan.md §1 */
  title: "一个人怎么开一家公司｜老何的AI内容工作站",
  description:
    "我没有团队，只有一套 AI 和九条业务线。这里放我的工序、课程和证据：一本书、一个能跑的工具、四平台 37,500 粉（2026-08-15）。值不值得学，自己判断。",

  // TODO(素材)
  wechat: "laohe_xxx",
  // TODO(素材)
  email: "",
  // TODO(素材)：给了路径就渲染 <img src=qrSrc>，留空则渲染「二维码待补」占位方块
  qrSrc: "",
  qrAlt: "老何的微信二维码，扫码加好友",

  /** 弹层标题（= 全站主 CTA 话术，content-plan v1.21：跟底部一字不差，都是「全稿 PDF」） */
  wechatDialogTitle: "加微信，领《选择》全稿 PDF",

  // TODO(素材)
  domain: "",
} as const;

/** 主导航：4 项，顺序冻结（site-spec §2） */
export const navItems = [
  { href: "/works", label: "作品" },
  { href: "/library", label: "内容库" },
  { href: "/courses", label: "课程" },
  { href: "/about", label: "关于" },
] as const;

/** 状态徽标的四种文案（design-spec §2.5）：文字已说明状态，色点只是加速识别 */
export type Status = "running" | "delivered" | "closed" | "restricted";

export const statusText: Record<Status, string> = {
  running: "在跑",
  delivered: "已交付",
  closed: "已收尾",
  restricted: "待公开",
};
