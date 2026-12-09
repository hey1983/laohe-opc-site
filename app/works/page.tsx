import type { Metadata } from "next";
import { getWorks } from "@/lib/content";
import { IndexList } from "@/components/detail/IndexList";

export const metadata: Metadata = {
  title: "作品 · 老何 · OPC",
  description: "一个人做出来的东西：账号体系、生产工具、内容作品。",
};

export default function WorksIndexPage() {
  const works = getWorks();

  return (
    <IndexList
      eyebrow="SELECTED WORKS"
      title="作品"
      desc="一个人做出来的东西。点进去看它长什么样、怎么做的。"
      items={works.map((work) => ({
        href: `/works/${work.slug}/`,
        title: work.title,
        summary: work.summary,
        meta: work.metric,
      }))}
      empty="作品还在整理，先看首页。"
    />
  );
}
