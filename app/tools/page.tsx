import type { Metadata } from "next";
import { getTools } from "@/lib/content";
import { IndexList } from "@/components/detail/IndexList";

export const metadata: Metadata = {
  title: "工具",
  description: "把工序做成能跑的东西：Skills、模板、方法论。",
};

export default function ToolsIndexPage() {
  const tools = getTools();

  return (
    <IndexList
      eyebrow="TOOLKIT"
      title="工具"
      desc="把工序做成可运行的 Skills：九份开源技能，覆盖内容生产的全链路。"
      items={tools.map((tool) => ({
        href: `/tools/${tool.slug}/`,
        title: tool.title,
        summary: tool.summary,
        meta: tool.group ? `${tool.group} · ${tool.typeLabel}` : tool.typeLabel,
      }))}
      empty="工具还在整理，先看首页。"
    />
  );
}
