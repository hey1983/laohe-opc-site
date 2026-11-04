import type { Status } from "./site";

/**
 * 首页第 2 块「三件硬作品」—— 文案逐字取自 content-plan.md §1 区块 2 表格。
 * cover 选填 + coverNote：无图也能看（site-spec §7.4.1 ②）。
 * TODO(素材)：cover 三张都还没有。
 *   - 《选择》书封：待做
 *   - AI 户型转 3D：现成文件在 D:\老何的应用开发\户型魔方\，脱敏后可放
 *     public/images/works/ai-floorplan-3d/01-cover.jpg（16:9，≤300KB）
 *   - 家居雷达后台截图：待脱敏
 * 给了 cover 就自动渲染 16:9 图 + 1px rule + 原结构；没给就只排文字，绝不留空框。
 */
export type HomeWork = {
  no: string;
  href: string;
  title: string;
  desc: string;
  status: Status;
  coverNote: string;
  cover?: { src: string; width: number; height: number; alt: string };
};

export const homeWorks: HomeWork[] = [
  {
    no: "01",
    href: "/works/xuanze",
    title: "《选择》——一本书，5 章全稿",
    desc: "讲一个公式：同一个选择，风险和收益谁先来，结果完全不同。5 章全部写完，docx 在本地，不是大纲。",
    status: "delivered",
    coverNote: "书封待补。目录与序已可读。",
  },
  {
    no: "02",
    href: "/works/ai-floorplan-3d",
    title: "AI 户型图转 3D——一个能跑的工具",
    desc: "上传一张户型图，识别墙体门窗，生成能转的 3D 房间。前后端、识别、建模、兜底，代码是我和 AI 一起写的。",
    status: "running",
    coverNote: "前后对比图待补。本地可运行。",
  },
  {
    no: "03",
    href: "/works/jiaju-leida",
    title: "家居雷达——一个真账号，四平台 37,500 粉",
    desc: "同一个选题，四个平台换四种写法。抖音单条最高 52.9 万播放（截至 2026-08-15）。",
    status: "running",
    coverNote: "截图待脱敏后补。",
  },
];
