import type { Metadata } from "next";
import { getAccount } from "@/lib/content";
import {
  ArchivePage,
  ArcIntro,
  ArcTimelineBlock,
  ArcFocusBlock,
  ArcWorksList,
  ArcNextBar,
  ArcFollowNote,
} from "@/components/archive/ArchivePage";

/**
 * /laohe-jiaju/ · 账号档案 01 老何的家居雷达（2026-12-21 三独立页改版）
 *
 * 内容全在 content/accounts/laohe-jiaju.yml（getAccount 读盘 + 字段校验，
 * 缺文件 / 校验不过 build 直接炸）。原 /wheels/house/ 撤掉，middleware 里 301 过来。
 * 模块顺序：页头 → 数字带 → 这个账号是什么（介绍，T33 提前到这里）→ 账号主页图区 →
 * 起号过程（时间线）→ 一个人 + AI（内容方向）→ 相关作品 → 对应产品（一条细框）→ 关注条 → 收尾 CTA。
 */
export async function generateMetadata(): Promise<Metadata> {
  const account = getAccount("laohe-jiaju");
  return {
    title: account.meta.title,
    description: account.meta.description,
  };
}

export default function LaoheJiajuPage() {
  const account = getAccount("laohe-jiaju");

  return (
    <ArchivePage
      back={account.back}
      eyebrow={account.eyebrow}
      title={account.title}
      en={account.en}
      lead={account.lead}
      status={account.status}
      stats={account.stats}
      shots={account.shots}
      intro={
        <ArcIntro
          heading={account.about?.heading}
          desc={account.about?.desc}
          role={account.role}
          body={account.body}
          chips={account.chips}
        />
      }
      cta={account.cta}
    >
      {account.timeline ? <ArcTimelineBlock timeline={account.timeline} /> : null}
      {account.focus ? <ArcFocusBlock focus={account.focus} /> : null}
      {account.works ? <ArcWorksList works={account.works} /> : null}
      {account.next ? <ArcNextBar next={account.next} /> : null}
      {account.follow ? <ArcFollowNote follow={account.follow} /> : null}
    </ArchivePage>
  );
}
