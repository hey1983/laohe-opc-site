import { Fragment } from "react";
import type { Home } from "@/lib/content";
import { RichText } from "@/components/ui/RichText";

/**
 * 屏 2 · OPC 架构（整屏沉一档：p2）
 *
 * 结构：四组（决策 / 职能 / 业务 / 支持），每组若干行，
 * 每行左边 4 栏（常规公司要招的人）+ 右边 8 栏（我墙上这块牌子谁在干）。
 *
 * v2 的双色语义全部由 CSS 承担，DOM 只负责一件事：标出「这一格写着老何」。
 *   左列（.cell）= 虚线框 + 浅色字 → 「常规公司要招的人，我这里空着」
 *   右列（.rc）  = 实线 + 白面 + 3px 青条 → 「机器在干」
 *   .rc--me     = 3px 竖条换成红 → 「我的名字在这一格」
 *
 * 判「我的名字」为什么不靠 variant：
 *   旧字段 variant: "biz" | "hr" 是按业务线分的（业务组六格全是 biz），
 *   跟「谁在干」没有关系。用它上色等于把「业务部」染红，语义是错的。
 *   现在读 cell.me（home.yml 里只加这一个布尔，文案一个字没动）。
 *
 * 两个坑已经绕开：
 * 1. 状态条不改 border-width，用 inset 阴影叠 —— 否则同组内文左缘会抖 1px
 * 2. 左栏用 flex + 每格 flex:1，不写死宽度 —— 「决策」那一组只有一格，要自己占满
 */
export function ArchScreen({ arch }: { arch: Home["arch"] }) {
  return (
    <section className="screen screen--sunk" id={arch.id}>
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
                  {row.right.map((cell) => (
                    <div className={`rc${cell.me ? " rc--me" : ""}`} key={cell.name}>
                      <div className="rc__name">{cell.name}</div>
                      <div className="rc__who">
                        <RichText text={cell.who} />
                      </div>
                    </div>
                  ))}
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
