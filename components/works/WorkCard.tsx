import Link from "next/link";
import type { HomeWork } from "@/data/works";
import { StatusBadge } from "../ui/StatusBadge";

/**
 * 作品卡（design-spec §5.4.1，2px 墨线级）
 * 无图是默认版式：2px 顶线 + 大号序号 + 标题 + 一句话 + 状态 + coverNote。
 * 有封面才填图（16:9），绝不留空框、不出现灰底、不出现破图。
 */
export function WorkCard({ work }: { work: HomeWork }) {
  return (
    <Link href={work.href} className="work-card">
      <div className="work-card__top">
        <span className="work-card__no" aria-hidden="true">
          {work.no}
        </span>
        <StatusBadge status={work.status} />
      </div>

      {work.cover ? (
        <div className="mt-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={work.cover.src}
            alt={work.cover.alt}
            width={work.cover.width}
            height={work.cover.height}
            loading="lazy"
            className="w-full h-auto"
            style={{ borderRadius: "var(--r)" }}
          />
          <div className="mt-3 h-px bg-rule" aria-hidden="true" />
        </div>
      ) : null}

      <h3 className="t-h3 work-card__title">{work.title}</h3>
      <p className="t-sm work-card__desc">{work.desc}</p>
      <p className="t-caption work-card__note">{work.coverNote}</p>
    </Link>
  );
}
