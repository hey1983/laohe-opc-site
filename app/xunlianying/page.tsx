import type { Metadata } from "next";
import { getTraining } from "@/lib/content";
import { ArchivePage, ArcCourses, ArcSyllabus } from "@/components/archive/ArchivePage";

/**
 * /xunlianying/ · 产品档案 01 线下训练营（2026-12-21 三独立页改版）
 *
 * 结构化信息在 content/training.yml（三门训练营、数字带、课程卡、课纲）。
 * 模块顺序：页头 → 数字带 → 三门训练营（带课程名片图）→ 课纲（三门课分别学什么）→ 收尾 CTA。
 * T24（2026-12-27）：信息表 dl（ArcFacts）整块撤 —— 老何：「这里删掉」；
 *   要恢复就把 facts 写回 training.yml，并把 <ArcFacts facts={training.facts} /> 接回这里。
 * T26（2026-12-27 老何）：底部整块正文（原来复用 content/cooperation/gongzuofang.md 的 Prose）删掉 ——
 *   三门课的说明在上面「三门训练营」卡 + 「三门课分别学什么」课纲里已经讲完，正文是重复的。
 *   md 文件本身保留不动（/cooperation/ 列表与 gongzuofang 详情页还在读它）。
 * 原 /wheels/ai/ 的 #workshops 与 /cooperation/gongzuofang/ 都在 middleware 301 到这一页。
 */
export async function generateMetadata(): Promise<Metadata> {
  const training = getTraining();
  return {
    title: training.meta.title,
    description: training.meta.description,
  };
}

export default function XunlianyingPage() {
  const training = getTraining();

  return (
    <ArchivePage
      back={training.back}
      eyebrow={training.eyebrow}
      title={training.title}
      en={training.en}
      lead={training.lead}
      status={training.status}
      stats={training.stats}
      shots={training.shots}
      cta={training.cta}
    >
      <ArcCourses block={training.courses} />
      <ArcSyllabus syllabus={training.syllabus} />
    </ArchivePage>
  );
}
