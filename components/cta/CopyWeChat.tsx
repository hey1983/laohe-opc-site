"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 「复制微信号」按钮 —— 全站唯一的客户端交互。
 *
 * 为什么需要它：二维码图还没给，屏 7 那张卡里如果只放一个占位框，
 * 「加微信，领工具包」这条动线就断在最后一厘米。复制微信号是现在唯一
 * 真能把这件事做完的动作。
 *
 * 三态：默认 → 复制中（同一帧内完成，不单独呈现）→ 已复制（2 秒后复原）。
 * 失败也有话说：clipboard 在 http 下不可用，退回 execCommand，再失败就提示手抄。
 */
export function CopyWeChat({
  id,
  label,
  doneLabel,
}: {
  id: string;
  label: string;
  doneLabel: string;
}) {
  const [state, setState] = useState<"idle" | "done" | "fail">("idle");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  async function writeToClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* 落到下面的兜底 */
    }

    // 兜底：http 页面里 navigator.clipboard 是 undefined，只能走老办法
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }

  async function handleClick() {
    const ok = await writeToClipboard(id);
    setState(ok ? "done" : "fail");

    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button type="button" className="qr__btn" onClick={handleClick} aria-live="polite">
      {state === "done" ? doneLabel : state === "fail" ? id : label}
    </button>
  );
}
