"use client";

import { useEffect, useRef } from "react";

/**
 * 顶部滚动进度尺：2px 朱红线（scaleX 0→1）+ 每 10% 黄铜刻（CSS ::before）+ 右下等宽读数。
 *
 * 只写 transform 与 textContent，不进 layout；rAF 节流，scroll 事件里不直接写样式。
 * 它是「进度信息」不是装饰 —— prefers-reduced-motion 下保留。
 */
export function ScrollProgress() {
  const fillRef = useRef<HTMLSpanElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const f = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${f.toFixed(4)})`;
      if (numRef.current) {
        numRef.current.textContent = `${String(Math.round(f * 100)).padStart(2, "0")}%`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="progress-top" aria-hidden="true">
        <span className="progress-top__fill" ref={fillRef} />
      </div>
      <span className="progress-num" aria-hidden="true" ref={numRef}>
        00%
      </span>
    </>
  );
}
