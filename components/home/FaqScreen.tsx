import { Fragment } from "react";
import { getSite, type Home } from "@/lib/content";
import { CopyWeChat } from "@/components/cta/CopyWeChat";
import { ScreenCap } from "@/components/home/ScreenCap";

/**
 * 屏 7 · 掏钱之前：左 FAQ 8 栏 + 右二维码卡 4 栏
 *
 * 二维码卡是「加微信」这条动线的终点：全站所有「加微信」按钮都跳到这里（#wechat）。
 * 卡片里那个按钮不是跳转，是复制微信号 —— 在二维码图还没有的当下，
 * 复制是唯一真正能完成「加微信」这个动作的路径。图到位后换 <img>，按钮保留。
 *
 * 微信号、二维码路径都从 content/site.yml 取，组件里不留字面量。
 */
export function FaqScreen({ block }: { block: Home["faq"] }) {
  const card = block.wechatCard;
  const settings = getSite();

  return (
    <section className="screen">
      <div className="wrap">
        <ScreenCap
          title={block.title}
          desc={block.desc}
          en={`FAQ\nBEFORE YOU PAY`}
        />

        <div className="g12 close">
          <div className="c8 faq">
            {block.items.map((item, index) => (
              <div className="faq__item" key={item.q}>
                <div className="faq__n">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="faq__q">{item.q}</div>
                <div className="faq__a">{item.a}</div>
              </div>
            ))}
          </div>

          <div className="c4 qr" id={card.id}>
            <div className="qr__title">
              {card.title.map((line, index) => (
                <Fragment key={line}>
                  {index > 0 ? <br /> : null}
                  {line}
                </Fragment>
              ))}
            </div>

            {/* 有二维码图就显示图，没有就显示虚线占位框。两者高度都是 168，不跳版。 */}
            <div className="qr__box">
              {settings.qrSrc ? (
                <img src={settings.qrSrc} alt={settings.qrAlt} />
              ) : (
                card.qrPlaceholder
              )}
            </div>

            <div className="qr__id">
              {card.wechatIdLabel.replace("{id}", settings.wechat)}
            </div>

            <CopyWeChat
              id={settings.wechat}
              label={card.button}
              doneLabel={card.buttonDone}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
