import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticle, getArticles } from "@/lib/content";
import { DetailShell } from "@/components/detail/DetailShell";
import { stripMarkup } from "@/lib/markdown";

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "文章不存在" };

  return {
    // 只给页面名，后缀交给 layout 的 title.template（同 works 详情页）
    title: article.title,
    description: stripMarkup(article.excerpt || article.body.slice(0, 80)),
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  return (
    <DetailShell
      backHref="/articles/"
      backLabel="文章"
      tag={article.category}
      title={article.title}
      summary={article.excerpt}
      meta={[
        { label: "日期", value: article.date },
        { label: "分类", value: article.category },
      ]}
      cover={article.cover}
      source="原文首发于微信公众号【源记物语】"
      body={article.body}
    />
  );
}
