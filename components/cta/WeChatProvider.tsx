"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import { CloseIcon } from "../ui/Icons";
import { CopyButton } from "./CopyButton";
import { QrBlock } from "./QrBlock";

type DialogCtx = { open: () => void };

const WeChatCtx = createContext<DialogCtx | null>(null);

export function useWeChatDialog(): DialogCtx {
  const ctx = useContext(WeChatCtx);
  if (!ctx) {
    throw new Error("WeChatProvider 缺失：加微信入口必须包在 WeChatProvider 里");
  }
  return ctx;
}

/**
 * 微信二维码弹层（design-spec §5.8，全站唯一一个 dialog）
 *
 * 只做 5 件事，多一件都不做：
 * 1. 原生 <dialog>.showModal() —— inert 与焦点限制由浏览器给，不手写 focus trap
 * 2. 打开时焦点到「关闭」按钮（最安全的默认），不是二维码也不是复制按钮
 * 3. Esc 关闭走原生 cancel；点遮罩关闭只判 e.target === dialog
 * 4. 关闭后焦点必须回触发按钮（close 事件里手动 focus）
 * 5. 三样缺一不可：二维码 ≥240 + 微信号纯文本 + 复制按钮
 */
export function WeChatProvider({
  children,
  wechat,
  qrSrc,
  qrAlt,
  title,
}: {
  children: React.ReactNode;
  wechat: string;
  qrSrc: string;
  qrAlt: string;
  title: string;
}) {
  const dlg = useRef<HTMLDialogElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const open = useCallback(() => {
    const el = dlg.current;
    if (!el) return;
    if (document.activeElement instanceof HTMLElement) {
      opener.current = document.activeElement;
    }
    if (!el.open) el.showModal();
    closeBtn.current?.focus();
  }, []);

  const close = useCallback(() => {
    dlg.current?.close();
  }, []);

  useEffect(() => {
    const el = dlg.current;
    if (!el) return;
    const onClose = () => {
      // 关闭后焦点回触发按钮
      opener.current?.focus();
      opener.current = null;
    };
    el.addEventListener("close", onClose);
    return () => el.removeEventListener("close", onClose);
  }, []);

  return (
    <WeChatCtx.Provider value={{ open }}>
      {children}

      <dialog
        ref={dlg}
        className="dlg"
        aria-labelledby="wechat-dialog-title"
        aria-describedby="wechat-dialog-hint"
        onClick={(e) => {
          if (e.target === dlg.current) close();
        }}
      >
        <button
          ref={closeBtn}
          type="button"
          className="dlg__close"
          aria-label="关闭"
          onClick={close}
        >
          <CloseIcon />
        </button>

        <h2 id="wechat-dialog-title" className="t-h3 dlg__title">
          {title}
        </h2>

        <div className="dlg__hr" />

        <div className="dlg__body">
          <QrBlock
            src={qrSrc}
            alt={qrAlt}
            size="lg"
            emptyNote="二维码待补（素材未到，先搜微信号）"
          />
          <p className="dlg__wx" id="dlg-wechat">
            微信号：{wechat}
          </p>
          <CopyButton
            text={wechat}
            className="dlg__copy"
            selectId="dlg-wechat"
          />
        </div>

        <div className="dlg__hr" />

        <p id="wechat-dialog-hint" className="dlg__hint">
          手机扫码，或在微信里搜索上面的号。
        </p>
      </dialog>
    </WeChatCtx.Provider>
  );
}
