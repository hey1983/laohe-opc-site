/**
 * 数字条（design-spec §6.3）：语义用 <dl>（描述列表最准）。
 * 375px 是 2×2，用 1px --rule 十字线分隔，不用 gap；
 * ≥768 一行四格，格间 1px --rule 竖线。
 *
 * 数字与单位必须分开渲染：数字走 mono + tabular-nums（纵向对齐），
 * 单位走 sans —— §3.2 明令「mono 不用于含中文的内容」，等宽字体没有中文，
 * 回落后与数字宽度不一致，「9 条」的「条」会明显不对齐。
 *
 * 四个数字都有出处与截止日——这是本块的全部说服力，别删来源行。
 */
type NumItem = { value: string; unit: string; label: string; src: string };

export function NumberBar({ items }: { items: readonly NumItem[] }) {
  return (
    <dl className="numbar">
      {items.map((item) => (
        <div key={item.value + item.unit} className="numbar__cell">
          <dt className="numbar__value">
            <span className="numbar__num">{item.value}</span>
            <span className="numbar__unit">{item.unit}</span>
          </dt>
          <dd className="numbar__label">
            {item.label}
            <span className="numbar__src">{item.src}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
