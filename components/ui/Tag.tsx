/** 分类徽标（design-spec §5.7）：高 24，内距 4×8，label 12 mono，1px --ink-2 描边，不可点 */
export function Tag({ children }: { children: React.ReactNode }) {
  return <span className="tag">{children}</span>;
}
