import type { Metadata } from "next";
import { getAccount, getArticles } from "@/lib/content";
import {
  ArchivePage,
  ArcIntro,
  ArcFocusBlock,
  ArcArticles,
  ArcWorksList,
  ArcNextBar,
  ArcFollowNote,
} from "@/components/archive/ArchivePage";

/**
 * /shiyantian/ · 账号档案 02 老何的AI内容实验田（2026-12-21 三独立页改版）
 *
 * 内容全在 content/accounts/shiyantian.yml。这个账号没有起号时间 / 里程碑原文，
 * 所以 yml 里没有 stats / timeline（页面不传 → 整块不渲染，不补空标题）；
 * 「在更的内容」的行数据仍读 content/articles/ 全量传进来。原 /wheels/ai/ 撤掉，301 过来。
 * T33（12-27 老何）：顺序改「这个账号是什么」→ 四个平台图区 → 内容方向 → 在更的内容。
 */
export async function generateMetadata(): Promise<Metadata> {
  const account = getAccount("shiyantian");
  return {
    title: account.meta.title,
    description: account.meta.description,
  };
}

export default function ShiyantianPage() {
  const account = getAccount("shiyantian");
  const rows = account.articles ? getArticles() : [];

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
      {account.focus ? <ArcFocusBlock focus={account.focus} /> : null}
      <ArcArticles block={account.articles} rows={rows} />
      {account.works ? <ArcWorksList works={account.works} /> : null}
      {account.next ? <ArcNextBar next={account.next} /> : null}
      {account.follow ? <ArcFollowNote follow={account.follow} /> : null}
    </ArchivePage>
  );
}
