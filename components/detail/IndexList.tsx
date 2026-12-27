import Link from "next/link";
import type { ReactNode } from "react";

/**
 * 目录页列表：一个编号、一个标题、一句话，整行可点。
 *
 * 为什么不做卡片网格：首页已经有卡片了，目录页再铺一遍卡片，等于把首页抄一份。
 * 这里用「清单」—— 编号对齐、标题一行、简介一行，密度高、扫得快，
 * 也符合瑞士那套「靠对齐和字号分层，不靠边框和阴影」的做法。
 *
 * 编号是 CSS 计数器（.idx__row::before），DOM 里不落节点，加减条目不用改数字。
 */
export type IndexItem = {
  href: string;
  title: string;
  summary?: string;
  meta?: string;
};

export function IndexList({
  eyebrow,
  title,
  desc,
  items,
  empty,
}: {
  eyebrow?: string;
  title: string;
  desc?: string;
  items: IndexItem[];
  empty?: string;
}): ReactNode {
  return (
    <main className="idx">
      {/* 页头暗带（方案 B：只有页头是炉黑，清单仍是纸面） */}
      <header className="band skin-kiln tex-grain tex-scan">
        <div className="band__in idx__band">
          {eyebrow ? <span className="idx__eyebrow">{eyebrow}</span> : null}
          <h1 className="idx__title">{title}</h1>
          {desc ? <p className="idx__desc">{desc}</p> : null}
        </div>
      </header>

      <div className="idx__inner">
        {items.length ? (
          <ol className="idx__list">
            {items.map((item) => (
              <li key={item.href} className="idx__row rv">
                <Link href={item.href} className="idx__link">
                  <span className="idx__body">
                    <span className="idx__name">{item.title}</span>
                    {item.summary ? (
                      <span className="idx__sum">{item.summary}</span>
                    ) : null}
                  </span>
                  {item.meta ? <span className="idx__meta">{item.meta}</span> : null}
                  <span className="idx__arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="idx__empty">{empty ?? "还没有内容。"}</p>
        )}

        <p className="idx__back rv">
          <Link href="/" className="tlink">
            ← 回首页
          </Link>
        </p>
      </div>
    </main>
  );
}
