import type { Metadata } from "next";
import { getCourses } from "@/lib/content";
import { IndexList } from "@/components/detail/IndexList";

/**
 * /cooperation/ · 合作（三条路：线上咨询 + 线下跟学 + 商务合作）
 *
 * 2026-12 起这一页是真的了（原来走 [...placeholder] 占位）：
 * 首页屏 6「全部交付方式 →」指这里，内容读 content/cooperation/*.md，
 * 与首页 services.cards 同源同批改 —— 会员已停售，原先单卖的课已并进线下训练营。
 *
 * T10（站主两级规则：导航只跳一级页、二级入口留在一级页里）：
 *   「线下训练营」已是一级页 /xunlianying/（导航外的独立页），不属合作列表的二级条目，
 *   所以这里按 slug 过滤掉 gongzuofang —— 列表 3 条与首页屏 6 的三张卡一一对应，
 *   desc 写「三条路」。content/cooperation/gongzuofang.md 保留不动（/xunlianying/ 读它的正文，
 *   旧 /cooperation/gongzuofang/ 仍由 middleware 301 到 /xunlianying/）。
 *
 * 清单条目：标题 + 一句话 + 右侧固定写「点击了解详情」（箭头 → 是 IndexList 自带的）。
 * 价格不再上这一行的右侧 —— 价格形态放在各条详情页的 meta「价格：…」里，
 * 首页屏 6 的三张卡已经用「定值 / 时长 / 面谈」三种形态把计价方式讲过一次了。
 * 三条一律同字：老何拍板「右侧全部改成点击了解详情」。
 */
export const metadata: Metadata = {
  title: "合作",
  description: "三条路：线上咨询、线下跟学、商务合作。",
};

export default function CooperationIndexPage() {
  // 线下训练营是一级页 /xunlianying/，不进本列表（见文件头 T10 说明）
  const courses = getCourses().filter((c) => c.slug !== "gongzuofang");

  return (
    <IndexList
      eyebrow="WORK WITH ME"
      title="合作"
      desc="三条路：线上咨询、线下跟学、商务合作。"
      items={courses.map((course) => ({
        href: `/cooperation/${course.slug}/`,
        title: course.title,
        summary: course.summary,
        meta: "点击了解详情",
      }))}
      empty="三条路的内容还在写，先看首页。"
    />
  );
}
