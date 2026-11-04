"use client";

import { useEffect, useRef, useState } from "react";

function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function selectTextById(id?: string) {
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  range.selectNodeContents(el);
  sel.removeAllRanges();
  sel.addRange(range);
}

/**
 * 复制微信号（site-spec §4.1 第 3 条 + design-spec §5.15）
 * - navigator.clipboard 优先，无 HTTPS / 无权限时走 execCommand 兜底
 * - 成功后文案变「已复制」，2000ms 复原；样式与颜色不变、不加禁用态、不弹 Toast
 * - 全站唯一需要 aria-live 的地方：复制结果用 sr-only 播报
 */
export function CopyButton({
  text,
  label = "复制",
  className = "",
  selectId,
}: {
  text: string;
  label?: string;
  className?: string;
  /** 复制失败时自动选中这段文字，方便长按复制 */
  selectId?: string;
}) {
  const [current, setCurrent] = useState(label);
  const [live, setLive] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function flash(next: string, announce: string) {
    setCurrent(next);
    setLive(announce);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCurrent(label);
      setLive("");
    }, 2000);
  }

  async function onCopy() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        flash("已复制", "已复制微信号");
        return;
      }
      throw new Error("no-clipboard");
    } catch {
      if (legacyCopy(text)) {
        flash("已复制", "已复制微信号");
      } else {
        selectTextById(selectId);
        flash("请长按选择", "复制失败，请长按选择微信号");
      }
    }
  }

  return (
    <>
      <button
        type="button"
        className={`btn btn--secondary btn--sm ${className}`}
        onClick={onCopy}
      >
        {current}
      </button>
      <span className="sr-only" aria-live="polite">
        {live}
      </span>
    </>
  );
}
