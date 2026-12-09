import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTool, getTools } from "@/lib/content";
import { DetailShell } from "@/components/detail/DetailShell";
import { stripMarkup } from "@/lib/markdown";

export const dynamicParams = false;

export function generateStaticParams() {
  return getTools().map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return { title: "工具不存在" };

  return {
    // 只给页面名，后缀交给 layout 的 title.template（同 works 详情页）
    title: tool.title,
    description: stripMarkup(tool.summary),
  };
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  return (
    <DetailShell
      backHref="/tools/"
      backLabel="工具"
      tag={tool.typeLabel}
      title={tool.title}
      summary={tool.summary}
      cover={tool.cover}
      body={tool.body}
      footer={
        tool.fileUrl ? (
          <p className="detail__download">
            <a href={tool.fileUrl} target="_blank" rel="noopener noreferrer">
              下载 / 打开 →
            </a>
          </p>
        ) : undefined
      }
    />
  );
}
