import { Fragment } from "react";
import type { Home } from "@/lib/content";
import { RichText } from "@/components/ui/RichText";

/**
 * 屏 2 · OPC 架构
 *
 * 结构：四组（决策 / 职能 / 业务 / 支持），每组若干行，
 * 每行左边 4 栏（常规公司要招的人）+ 右边 8 栏（我墙上这块牌子谁在干）。
 *
 * 两个坑已经绕开：
 * 1. 强调格不改 border-width，用 inset 阴影叠 —— 否则内文左缘会抖 1px（§4.4）
 * 2. 左栏用 flex + 每格 flex:1，不写死宽度 —— 「决策」那一组只有一格，要自己占满
 */
export function ArchScreen({ arch }: { arch: Home["arch"] }) {
  return (
    <section className="screen" id={arch.id}>
      <div className="wrap">
        <div className="cap">
          <h2>{arch.title}</h2>
          <p>
            {arch.desc.map((line, index) => (
              <Fragment key={line}>
                {index > 0 ? <br /> : null}
                {line}
              </Fragment>
            ))}
          </p>
        </div>

        {arch.groups.map((group) => (
          <div className="sect" key={group.label}>
            <div className="sect__label">{group.label}</div>

            {group.rows.map((row, rowIndex) => (
              <div className="split" key={`${group.label}-${rowIndex}`}>
                <div className="split__left">
                  {row.left.map((cell) => (
                    <div
                      className={`cell${cell.strong ? " cell--strong" : ""}`}
                      key={cell.name}
                    >
                      <div className="cell__name">{cell.name}</div>
                    </div>
                  ))}
                </div>

                <div className="split__right">
                  {row.right.map((cell) => {
                    const variant =
                      cell.variant === "biz"
                        ? " rc--biz"
                        : cell.variant === "hr"
                          ? " rc--hr"
                          : "";
                    return (
                      <div className={`rc${variant}`} key={cell.name}>
                        <div className="rc__name">{cell.name}</div>
                        <div className="rc__who">
                          <RichText text={cell.who} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ))}

        <div className="staff">
          <div className="staff__head">
            <div className="staff__title">{arch.staff.title}</div>
            <div className="staff__note">{arch.staff.note}</div>
          </div>
          <div className="staff__body">
            {arch.staff.columns.map((column) => (
              <div className="staff__col" key={column.key}>
                <div className="staff__key">{column.key}</div>
                <div className="staff__members">
                  {column.members.map((member, index) => (
                    <Fragment key={member}>
                      {index > 0 ? <br /> : null}
                      {member}
                    </Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
