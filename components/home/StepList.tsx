import { steps } from "@/data/home";

/**
 * 七步工序表（design-spec §6.3 专条）
 * HTML 是 <ol> 不是 <table>：这张表的价值是顺序（1→7），不是跨行横向对照，
 * 所以 375px 走档 A 竖卡（不是横滑）。用 <table> 再打散成卡＝既丢语义又丢对照。
 * ≥768 用 4 列 Grid：48px / 1fr / 96px / 2fr，行间 1px --rule。
 */
export function StepList() {
  return (
    <ol className="steps">
      {steps.map((step) => (
        <li key={step.no} className="steps__item">
          <div className="steps__head">
            <span className="steps__no" aria-hidden="true">
              {step.no}
            </span>
            <h3 className="steps__name">{step.name}</h3>
            <span className="steps__who">{step.who}</span>
          </div>
          <p className="steps__what">{step.what}</p>
        </li>
      ))}
    </ol>
  );
}
