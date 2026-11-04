/**
 * 全站级常量：只放 content/home.yml 里没有的东西。
 *
 * 分工（一个值只允许有一个真源）：
 *   - 品牌名、导航、页面上所有文案 → content/home.yml（老何要在后台自己改，CMS 读它）
 *   - 联系方式、二维码、域名、站点 title/description → 本文件（这些不是页面内容，是配置）
 *
 * TODO(素材)：老何还没给的四样，上线前必须替换。
 *   1. wechat —— 真实微信号（现在是设计稿上的 laohe-opc）
 *   2. email  —— 真实邮箱（留空时页脚不渲染这一项，不造假地址）
 *   3. qrSrc  —— 二维码图路径（留空时渲染虚线占位框）
 *   4. domain —— 正式域名（留空时不出 canonical）
 * 四样齐了：把值填上、二维码丢进 public/wechat/qr.png，别的文件一个字都不用动。
 */
export const site = {
  // TODO(素材)
  wechat: "laohe-opc",
  // TODO(素材)
  email: "",
  // TODO(素材)
  qrSrc: "",
  qrAlt: "老何的微信二维码，扫码加好友",
  // TODO(素材)
  domain: "",

  /* 浏览器标签页与搜索结果里的标题/摘要，不进页面正文 */
  title: "一个人的公司，十个部门｜老何 · OPC",
  description:
    "我没有团队，我有一套 AI。十个部门挂在一个人墙上，九个 AI 在值班。这里放我的工序、工具、案例和课程。",
} as const;
