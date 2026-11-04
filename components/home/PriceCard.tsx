import Link from "next/link";
import type { CourseTier } from "@/data/courses";

/**
 * 课程价格卡（site-spec §3.1 第 8 行：每卡只有三行）
 * ① 阶数 / ② 价格（mono 大字号，精确值不写区间） / ③ 一句话交付物（≤14 汉字短句）
 * 不给描述段落、不写「适合谁」（那些归 /courses）。这块是价格锚，不是导航。
 * 第三行有短句与长版两层数据：卡上只放短句，长版在 data/courses.ts 里留给 /courses，
 * 不用 CSS 截断去凑（text-overflow 在这里等于把承诺藏起来）。
 * 整卡点进 /courses 对应锚点（#v99 / #v3999 / #v7999 / #v9999 已冻结）。
 */
export function PriceCard({ tier }: { tier: CourseTier }) {
  return (
    <Link href={`/courses/#${tier.anchor}`} className="price-card">
      <h3 className="t-h3 price-card__name">{tier.name}</h3>
      <p className="price-card__num">{tier.price}</p>
      <p className="t-sm price-card__give">{tier.deliverableShort}</p>
    </Link>
  );
}
