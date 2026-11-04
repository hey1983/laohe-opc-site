/**
 * 区块页码（design-spec §1.2「编号即页码」）：
 * 通栏 1px --rule + 右端 `01 / 08`（12px 等宽 ink-2）。
 * 编号是版式记号，读屏念出来只是噪音，故对辅助技术隐藏；
 * 区块结构由 <section aria-labelledby> + 标题承担。
 */
export function SectionMark({ n }: { n: string }) {
  return (
    <div className="sec-mark" aria-hidden="true">
      <span className="sec-mark__n">{n} / 08</span>
    </div>
  );
}
