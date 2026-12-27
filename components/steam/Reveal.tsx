"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * 动效接线（全站只挂这一个 client 组件，layout 里渲染一次）：
 *
 *   1. 进入视口显现：给 .rv 加 .in（只播一次，unobserve）——
 *      同组（同父级）的 .rv 自动 stagger 60ms，最多排到 240ms。
 *      prefers-reduced-motion：直接全部 .in。
 *   2. 数字滚动：元素带 data-to（data-suffix / data-final / data-dur 可选）。
 *      SSR 输出的是终值（无 JS / 爬虫看到的是真实数字），JS 接管时才先置 0，
 *      进入视口（threshold .4）用 600ms easeOutCubic 滚到目标，只播一次。
 *      非数字项（"012" 这种前导 0、或不以 1-9 开头）由渲染层直接不输出 data-to。
 *
 * 没 JS 时：html 没有 .js 类（或 2.6s 兜底超时）→ .rv 不会隐身，页面完整可读。
 *
 * T11：effect 依赖 pathname —— Next <Link> 客户端换页时这个 layout 里的组件不会重挂，
 * 旧写法只在首次加载观察过一遍 .rv；换页后新页面的 .rv 全都停在 opacity:0（首屏空白，
 * 2.6s 兜底也只在首份文档跑过一次）。改成每次路由变化重查一遍 .rv 并重新挂 IO，
 * 滚动到锚点（/works/ → 首页 /#tools）后视口里的 .rv 依然能正常显现。
 */
export function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    const win = window as unknown as { __rvReady?: boolean };
    win.__rvReady = true;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = Array.from(document.querySelectorAll<HTMLElement>(".rv"));
    const nums = Array.from(document.querySelectorAll<HTMLElement>("[data-to]"));

    const finish = (el: HTMLElement) => {
      const to = el.dataset.to ?? "0";
      const prefix = el.dataset.prefix ?? "";
      const suffix = el.dataset.suffix ?? "";
      el.textContent = el.dataset.final ?? `${prefix}${to}${suffix}`;
    };

    const animate = (el: HTMLElement) => {
      const to = parseFloat(el.dataset.to ?? "0");
      const prefix = el.dataset.prefix ?? "";
      const suffix = el.dataset.suffix ?? "";
      const finalText = el.dataset.final ?? null;
      const dur = Number(el.dataset.dur ?? 600);
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        el.textContent = prefix + String(Math.round(to * e)) + suffix;
        if (k < 1) window.requestAnimationFrame(step);
        else el.textContent = finalText ?? `${prefix}${to}${suffix}`;
      };
      window.requestAnimationFrame(step);
    };

    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      nums.forEach(finish);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          if (!el.style.getPropertyValue("--d")) {
            const parent = el.parentElement;
            const sibs = parent
              ? (Array.from(parent.children).filter((c) => c.classList.contains("rv")) as HTMLElement[])
              : [];
            const idx = Math.max(0, sibs.indexOf(el));
            el.style.setProperty("--d", `${Math.min(idx, 4) * 60}ms`);
          }
          el.classList.add("in");
          io.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));

    // 数字：SSR 已经是终值；JS 接管先置 0（带后缀），滚入再滚到目标
    const ioNum = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animate(entry.target as HTMLElement);
          ioNum.unobserve(entry.target);
        });
      },
      { threshold: 0.4 },
    );
    nums.forEach((el) => {
      el.textContent = `${el.dataset.prefix ?? ""}0${el.dataset.suffix ?? ""}`;
      ioNum.observe(el);
    });

    return () => {
      io.disconnect();
      ioNum.disconnect();
    };
  }, [pathname]);

  return null;
}
