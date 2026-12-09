import type { Metadata } from "next";
import { getArticles } from "@/lib/content";
import { IndexList } from "@/components/detail/IndexList";

export const metadata: Metadata = {
  title: "文章 · 老何 · OPC",
  description: "一个人开公司的复盘、方法和踩过的坑。",
};

export default function ArticlesIndexPage() {
  const articles = getArticles();

  return (
    <IndexList
      eyebrow="WRITING"
      title="文章"
      desc="一个人开公司的复盘、方法和踩过的坑。不写正确的话，写有用的。"
      items={articles.map((article) => ({
        href: `/articles/${article.slug}/`,
        title: article.title,
        summary: article.excerpt,
        meta: article.date,
      }))}
      empty="文章还在写，先看首页。"
    />
  );
}
