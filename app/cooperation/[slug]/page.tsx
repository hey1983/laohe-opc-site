import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCourses } from "@/lib/content";
import { DetailShell } from "@/components/detail/DetailShell";

/**
 * /cooperation/<slug>/ · 合作详情（线上咨询 / 线下跟学 / 线下训练营 / 商务合作）
 *
 * 字段全来自 content/cooperation/*.md 的 frontmatter；正文现在是一句「（正文待补。）」，
 * 交给 DetailShell 的 Prose 原样渲染。
 *
 * dynamicParams = false：content 里没有的 slug 直接 404，不生成空白壳 ——
 * 后台删掉一条（比如停售的会员），线上那一页跟着消失。
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return getCourses().map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourses().find((course) => course.slug === slug);
  if (!course) return { title: "合作不存在" };

  return {
    // 只给页面名，后缀交给 layout 的 title.template（同 works / tools 详情页）
    title: course.title,
    description: course.summary,
  };
}

export default async function CooperationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = getCourses().find((course) => course.slug === slug);
  if (!course) notFound();

  const price = `${course.price}${course.priceUnit ? ` ${course.priceUnit}` : ""}`;

  return (
    <DetailShell
      backHref="/cooperation/"
      backLabel="合作"
      tag={course.tag}
      title={course.title}
      summary={course.summary}
      meta={[{ label: "价格", value: price }]}
      // 封面图来自 frontmatter 的 cover（/uploads/xxx）；留空 = DetailShell 整块不渲染，不留灰框
      cover={course.cover}
      body={course.body}
    />
  );
}
