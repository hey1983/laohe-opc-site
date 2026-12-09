import type { Metadata } from "next";
import { getTools } from "@/lib/content";
import { IndexList } from "@/components/detail/IndexList";

export const metadata: Metadata = {
  title: "工具 · 老何 · OPC",
  description: "把工序做成能跑的东西：Skills、模板、方法论。",
};

export default function ToolsIndexPage() {
  const tools = getTools();

  return (
    <IndexList
      eyebrow="TOOLKIT"
      title="工具"
      desc="我把自己的工序做成了能跑的东西。你能拿走的，都在这里。"
      items={tools.map((tool) => ({
        href: `/tools/${tool.slug}/`,
        title: tool.title,
        summary: tool.summary,
        meta: tool.typeLabel,
      }))}
      empty="工具还在整理，先看首页。"
    />
  );
}
