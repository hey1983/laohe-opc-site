import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWork, getWorks } from "@/lib/content";
import { DetailShell } from "@/components/detail/DetailShell";
import { stripMarkup } from "@/lib/markdown";

/**
 * 作品详情页。
 *
 * dynamicParams = false：内容里没有的 slug 直接 404，不会生成空白壳。
 * 这样后台删掉一条作品，线上那一页也跟着消失，不会留个空页面被管局抽查到。
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return getWorks().map((work) => ({ slug: work.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) return { title: "作品不存在" };

  return {
    title: `${work.title} · 老何 · OPC`,
    description: stripMarkup(work.summary),
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) notFound();

  const meta: Array<{ label: string; value: string }> = [];
  if (work.metric) meta.push({ label: "关键数字", value: work.metric });
  if (work.metricNote) meta.push({ label: "数字出处", value: work.metricNote });

  return (
    <DetailShell
      backHref="/works/"
      backLabel="作品"
      tag="作品"
      title={work.title}
      summary={work.summary}
      meta={meta}
      cover={work.cover}
      videoFile={work.videoFile}
      videoUrl={work.videoUrl}
      videoNote={work.videoNote}
      body={work.body}
    />
  );
}
