import Link from "next/link";
import type { EvidenceCard as EvidenceCardData } from "@/data/lines";
import { ArrowIcon } from "../ui/Icons";
import { StatusBadge } from "../ui/StatusBadge";
import { Tag } from "../ui/Tag";

/**
 * 凭证卡（design-spec §6.4 专条）
 * 375 单列 / 768+ 三列；卡内 3 个线名恒为竖排（171px 双列放不下 4–5 个汉字）。
 * 2px 顶线是全页最重的线之一，别降成 1px。
 */
export function EvidenceCard({ card }: { card: EvidenceCardData }) {
  return (
    <div className="ev-card">
      <Tag>{card.label}</Tag>
      <h3 className="t-h3 mt-3">{card.title}</h3>
      <p className="t-sm text-ink-2 mt-2">{card.sub}</p>

      <ul className="ev-card__lines">
        {card.lines.map((line) => (
          <li key={line.name} className="ev-card__row">
            <span className="ev-card__name">{line.name}</span>
            <StatusBadge status={line.status} />
          </li>
        ))}
      </ul>

      <Link href="/works" className="tlink tlink--quiet ev-card__more">
        看这 3 条
        <ArrowIcon size={12} />
      </Link>
    </div>
  );
}
