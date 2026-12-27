"use client";

import { useEffect, useRef } from "react";

/**
 * 开屏机器层 · 夜炉双飞轮（移植自 _原型/开屏-双飞轮-v4.html）
 *
 * 一台「看得见在转」的机器：双飞轮 + 中齿轮 + 皮带 + 炉火 + 烟/火星 canvas + 压力表。
 *
 * 参数（与 v4 一致）：
 *   · 首屏 svg translateY 50% 起步；滚动 p 0→0.40 升满；p 0→0.18 文案层淡出（在 Hero.tsx）
 *   · 挂点 / 压力表 p 0.16→0.36 浮现
 *   · 轮组 scale 1.0→1.08（p 0.1→0.6），整机 scale 1.0→1.06（p 0.4→1.0）
 *   · 滚动加煤：boost += Δy·0.10（夹 ±10），惯性 exp(-dt·2.4)
 *   · 悬停 / 聚焦挂点：轮速降到基速 ×0.06（「机器停下来听你说话」）
 *
 * 与原型的三处刻意不同：
 *   1. 挂点是真 <a href>（同窗），不是 window.open；Tab 顺序 01→04，Enter 可进
 *   2. 没有 firstGesture() 自动出声 —— 声音只在 SoundToggle 按钮里开关
 *   3. prefers-reduced-motion：不开粒子、不做滚动驱动，轮子静止；SVG 里的 4 个挂点由
 *      steam.css §10 隐藏（p 恒为 0 时它们的位置会压到横条、下排还被裁），
 *      改由 Hero.tsx 里的 .rig-links 一条常显链接承接（同样 4 个链接）
 *   ≤1023px：整层由 CSS 隐藏（display:none），开屏交给 globals 的单列文档流
 *
 * T17（2026-12-27 站主「去重」）：首屏壳体收回一屏高（.hero-k = min(100vh, 900px)，steam.css §20），
 * 没有滚动行程 → 静态模式（staticMode）。T18 把静态取值改回起点 p=0（= T14 截图那张
 * 干净的落位：轮子只从底边探出轮缘 + 火光，文字层不被压）：
 *   · p 固定 0、so 固定 0（挂点在 p=0 本就不该出现，四入口内容在屏 2，首屏不重复展示）；
 *   · 四挂点 opacity 0 + pointerEvents none + tabindex="-1"（看不见就不在 Tab 序里）；
 *   · 压力表隐藏（p=0 没有读数意义）；onFocusStation 静态模式不做滚动补偿；
 *   · 怠速/火/烟/火星/齿轮照旧；reduce 分支不动（so=1、pointerEvents auto、tabIndex 不碰，
 *     其可见入口本来由 CSS §10 的 .rig-links 承接）。
 *
 * T19（2026-12-27 站主：轮子只在底边、跟下一屏衔接突兀）：静态模式（且非 reduce）改用
 * 「展示姿态」——整机缩小、水平居中、放进首屏下半屏，两只轮子整圆可见（不再只剩两条弧）：
 *   · svg 用固定 transform `translate(0%, Y%) scale(S)`，由 viewBox 几何反推（见 computeShowcase）；
 *   · 轮心/齿轮/皮带/炉火/烟/火星全跟着 svg 走（svgToStage 用 getScreenCTM，自动跟随）；
 *   · 挂点仍 opacity 0 / PE none / tabindex -1（名称归屏 2 讲）；压力表仍隐藏；
 *   · 底部渐隐是 CSS（steam.css §20 给 .steam-rig 的 mask），不在这里。
 *
 * T21（2026-12-27 14:53 站主「还是没解决」）：T19 的 SHOWCASE_MIN_H=860 闸门让 768–800 高的窗口
 * 走不到展示姿态、退回巨轮被 archbar 切 → 闸门去掉，所有静态桌面高度都走展示姿态；
 * band 改按真实 DOM 量（top = .facts 下沿 + 10；bottom = archbar 上缘 − 6 / 隐藏时 H − 14）；
 * S = clamp(avail/(440k), 0.12, 0.6)；S < 0.34 时隐藏轮心两行机刻小字。reduce 仍不套。
 */

export type RigStation = {
  name: string;
  tag: string;
  href: string;
};

/** 挂点位置（viewBox 1200×720 坐标）：左上 01 / 左下 02 / 右上 03 / 右下 04 */
const STATION_POS: Array<[number, number]> = [
  [300, 168],
  [300, 632],
  [900, 168],
  [900, 632],
];
const LX = 300;
const LY = 400;
const RX = 900;
const RY = 400;
const R = 220;
const SVG_NS = "http://www.w3.org/2000/svg";

type Attrs = Record<string, string | number>;
function svgEl(name: string, attrs: Attrs, parent?: Element | null) {
  const node = document.createElementNS(SVG_NS, name);
  for (const key in attrs) node.setAttribute(key, String(attrs[key]));
  if (parent) parent.appendChild(node);
  return node;
}
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [
  cx + Math.cos((deg * Math.PI) / 180) * r,
  cy + Math.sin((deg * Math.PI) / 180) * r,
];
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * 线稿配色（全部走 steam.css 的令牌；SVG 表现属性不能写 var()，改用 style：
 *   stroke / fill 只做「指向令牌」，数值（width / opacity）仍是属性）
 */

/** 线稿：飞轮（轮缘双圈 + 72 刻度 + 10 辐条 + 一根红漆辐条 + 高光弧 + 轮毂 6 铆钉） */
function buildWheel(g: Element, cx: number, cy: number, radius: number) {
  svgEl("circle", { cx, cy, r: radius, fill: "none", stroke: "url(#rigRim)", "stroke-width": 3 }, g);
  svgEl("circle", { cx, cy, r: radius - 13, fill: "none", "stroke-width": 1, opacity: ".75", style: "stroke: var(--brass-mid)" }, g);
  for (let i = 0; i < 72; i++) {
    const a = i * 5;
    const long = i % 6 === 0;
    const [x1, y1] = pol(cx, cy, radius - 13, a);
    const [x2, y2] = pol(cx, cy, radius - (long ? 28 : 21), a);
    svgEl(
      "line",
      { x1, y1, x2, y2, "stroke-width": long ? 1.1 : 0.6, opacity: long ? ".7" : ".35", style: "stroke: var(--brass-lit)" },
      g,
    );
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 36;
    const [x1, y1] = pol(cx, cy, 50, a);
    const [x2, y2] = pol(cx, cy, radius - 70, a);
    svgEl("line", { x1, y1, x2, y2, "stroke-width": 4, "stroke-linecap": "round", style: "stroke: var(--brass-dark)" }, g);
    svgEl("line", { x1, y1, x2, y2, "stroke-width": 1.1, opacity: ".85", style: "stroke: var(--brass-glow)" }, g);
  }
  const [rx1, ry1] = pol(cx, cy, 50, 0);
  const [rx2, ry2] = pol(cx, cy, radius - 70, 0);
  svgEl(
    "line",
    { x1: rx1, y1: ry1, x2: rx2, y2: ry2, "stroke-width": 5, "stroke-linecap": "round", filter: "url(#rigGlow)", style: "stroke: var(--ember)" },
    g,
  );
  const [dx, dy] = pol(cx, cy, radius - 6, 0);
  svgEl("circle", { cx: dx, cy: dy, r: 4.5, filter: "url(#rigGlow)", style: "fill: var(--ember)" }, g);
  const [h1x, h1y] = pol(cx, cy, radius - 1, -28);
  const [h2x, h2y] = pol(cx, cy, radius - 1, 24);
  svgEl(
    "path",
    { d: `M ${h1x} ${h1y} A ${radius - 1} ${radius - 1} 0 0 1 ${h2x} ${h2y}`, fill: "none", "stroke-width": 3.2, opacity: ".7", "stroke-linecap": "round", style: "stroke: var(--brass-arc)" },
    g,
  );
  svgEl("circle", { cx, cy, r: radius - 70, fill: "none", "stroke-width": 1.2, style: "stroke: var(--brass-mid)" }, g);
  svgEl("circle", { cx, cy, r: 56, fill: "none", "stroke-width": 1.8, style: "stroke: var(--brass-lit)" }, g);
  svgEl("circle", { cx, cy, r: 44, fill: "none", "stroke-width": 1, style: "stroke: var(--brass-mid)" }, g);
  for (let i = 0; i < 6; i++) {
    const [bx, by] = pol(cx, cy, 49, i * 60);
    svgEl("circle", { cx: bx, cy: by, r: 2.6, style: "fill: var(--brass-glow)" }, g);
  }
}

/** 转动拖影：速度上来才显 */
function buildGhost(g: Element, cx: number, cy: number, radius: number) {
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * 360 + (i % 3) * 2.4;
    const [x1, y1] = pol(cx, cy, 52, a);
    const [x2, y2] = pol(cx, cy, radius - 14, a);
    svgEl("line", { x1, y1, x2, y2, "stroke-width": 1, opacity: ".5", style: "stroke: var(--brass-glow)" }, g);
  }
  g.setAttribute("opacity", "0");
}

/** 中齿轮：14 齿 path + 内圈 + 红芯 */
function buildGear(g: Element, cx: number, cy: number, radius: number, teeth: number) {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = (i * 2 * Math.PI) / teeth;
    const step = (2 * Math.PI) / teeth;
    const p = (a: number, r: number): [number, number] => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    pts.push(
      p(a0, radius),
      p(a0 + step * 0.28, radius),
      p(a0 + step * 0.36, radius + 10),
      p(a0 + step * 0.64, radius + 10),
      p(a0 + step * 0.72, radius),
      p(a0 + step, radius),
    );
  }
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ") + " Z";
  svgEl("path", { d, "stroke-width": 1.5, style: "fill: var(--rig-plate); stroke: var(--brass-lit)" }, g);
  svgEl("circle", { cx, cy, r: radius - 16, fill: "none", "stroke-width": 1, style: "stroke: var(--brass-mid)" }, g);
  svgEl("circle", { cx, cy, r: 14, fill: "none", "stroke-width": 1.4, filter: "url(#rigGlow)", style: "stroke: var(--ember)" }, g);
  svgEl("circle", { cx, cy, r: 4, style: "fill: var(--ember)" }, g);
}

export function SteamRig({ stations }: { stations: RigStation[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const floorRef = useRef<SVGEllipseElement>(null);
  const machineRef = useRef<SVGGElement>(null);
  const beltGroupRef = useRef<SVGGElement>(null);
  const beltRef = useRef<SVGPathElement>(null);
  const ghostLRef = useRef<SVGGElement>(null);
  const ghostRRef = useRef<SVGGElement>(null);
  const wheelLRef = useRef<SVGGElement>(null);
  const wheelRRef = useRef<SVGGElement>(null);
  const gearRef = useRef<SVGGElement>(null);
  const gaugeRef = useRef<SVGGElement>(null);
  const gaugeArcRef = useRef<SVGPathElement>(null);
  const gaugeTicksRef = useRef<SVGGElement>(null);
  const gaugeNeedleRef = useRef<SVGLineElement>(null);
  const gaugePctRef = useRef<SVGTextElement>(null);
  const hubLRef = useRef<SVGGElement>(null);
  const hubRRef = useRef<SVGGElement>(null);
  const stationRefs = useRef<Array<Element | null>>([]);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    const canvas = canvasRef.current;
    const machine = machineRef.current;
    const beltGroup = beltGroupRef.current;
    const belt = beltRef.current;
    const ghostL = ghostLRef.current;
    const ghostR = ghostRRef.current;
    const wheelL = wheelLRef.current;
    const wheelR = wheelRRef.current;
    const gear = gearRef.current;
    const gauge = gaugeRef.current;
    const gaugeArc = gaugeArcRef.current;
    const gaugeTicks = gaugeTicksRef.current;
    const gaugeNeedle = gaugeNeedleRef.current;
    const gaugePct = gaugePctRef.current;
    const floorGlow = floorRef.current;
    if (
      !root || !svg || !canvas || !machine || !beltGroup || !belt || !ghostL || !ghostR ||
      !wheelL || !wheelR || !gear || !gauge || !gaugeArc || !gaugeTicks || !gaugeNeedle ||
      !gaugePct || !floorGlow
    ) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const heroK = root.closest(".hero-k") as HTMLElement | null;
    const pin = root.closest(".hero-k__pin") as HTMLElement | null;
    if (!heroK || !pin) return;

    /* T17/T18：无滚动行程（.hero-k 只有一屏高）→ 静态模式：p 固定 0（起点落位）、
       挂点不露面不入 Tab 序、压力表隐藏（详见文件头 T17/T18 说明） */
    const staticMode = heroK.offsetHeight - window.innerHeight <= 2;

    /* T19/T21：静态「展示姿态」（staticMode 且非 reduce）——整机缩小放进首屏下半屏，轮子整圆可见。
       几何反推（.rig__svg 充满首屏 W×H，viewBox 1200×720 meet 居中 → 1 单位 = k px）：
         轮心 viewBox (300|900, 400)、R=220；viewBox 中心 360 映射到 H/2 →
         轮心未变换时 y = H/2 + 40k，未变换轮底 = H/2 + 260k、轮顶 = H/2 − 180k；
         svg 用 translate(0%, Y%) scale(S)（transform-origin 50% 50%）：先绕中心缩、再整体下移 ty。
         ty = bottom − radius − (H/2 + 40kS) → 轮底落在 bottom、轮顶落在 top（横向天然居中）。
       T19 用写死的 SHOW_TOP/SHOW_FLOOR 且带 SHOWCASE_MIN_H=860 闸门 → 站主窗口 768–800 高走不到展示姿态，
       退回 translate(0%,50%) scale(1) 的巨轮被 archbar 硬切（站主 14:53「还是没解决」）。
       T21：闸门去掉（所有静态桌面高度都走展示姿态），band 按真实 DOM 量：
         top = .facts 下沿 + 10（各高度恒 560）；bottom = archbar 可见时 archbar 上缘 − 6，
         archbar 隐藏（H ≤ 740）时 H − 14；avail = bottom − top；S = clamp(avail/(440k), 0.12, 0.6)。
       S < 0.34（轮太小、机刻小字只剩 3–4px）→ 隐藏轮心两行 hub 文案；S ≥ 0.34 保持原样。
       reduce 不套（保持原样：p=0 + .rig-links）。 */
    const showcase = staticMode && !reduce;
    let showTransform = "";
    const computeShowcase = () => {
      if (!showcase) return;
      const H = heroK.offsetHeight;
      const W = pin.clientWidth || heroK.clientWidth;
      const base = pin.getBoundingClientRect().top; /* 首屏顶（轮带都在首屏坐标系里算） */
      const facts = pin.querySelector(".facts") as HTMLElement | null;
      const archbar = pin.querySelector(".archbar") as HTMLElement | null;
      const top = (facts ? facts.getBoundingClientRect().bottom - base : 550) + 10;
      const archOn = !!archbar && archbar.offsetHeight > 0 && getComputedStyle(archbar).display !== "none";
      const bottom = archOn ? archbar!.getBoundingClientRect().top - base - 6 : H - 14;
      const k = Math.min(W / 1200, H / 720); /* viewBox meet：1 单位 = k px */
      const avail = Math.max(8, bottom - top);
      const S = Math.max(0.12, Math.min(0.6, avail / (440 * k))); /* 440 = 2R */
      const radius = 220 * k * S;
      const ty = bottom - radius - (H / 2 + 40 * k * S); /* 轮底贴 bottom → ty */
      showTransform = `translate(0%, ${((ty / H) * 100).toFixed(2)}%) scale(${S.toFixed(4)})`;
      const hideHub = S < 0.34; /* 小轮到这一步字只剩 3–4px 不可读 → 隐藏轮心机刻 */
      if (hubLRef.current) hubLRef.current.style.opacity = hideHub ? "0" : "";
      if (hubRRef.current) hubRRef.current.style.opacity = hideHub ? "0" : "";
    };
    computeShowcase();

    /* 画布里的烟 / 火星要拼 rgba()，色值同样不住在这个文件里：
       从 :root 的「r,g,b」三元组令牌读一次（令牌见 steam.css :root 的 --fx-*） */
    const cs = getComputedStyle(document.documentElement);
    const tok = (name: string) => cs.getPropertyValue(name).trim();
    const fxSmoke1 = tok("--fx-smoke-1");
    const fxSmoke2 = tok("--fx-smoke-2");
    const fxSmoke3 = tok("--fx-smoke-3");
    const fxEmber1 = tok("--fx-ember-1");
    const fxEmber2 = tok("--fx-ember-2");
    const fxEmber3 = tok("--fx-ember-3");

    /* ---------- 线稿 ---------- */
    buildWheel(wheelL, LX, LY, R);
    buildWheel(wheelR, RX, RY, R);
    buildGhost(ghostL, LX, LY, R);
    buildGhost(ghostR, RX, RY, R);
    buildGear(gear, 600, 400, 52, 14);

    /* ---------- 炉火辉光（靠前插入 → 压在轮子后面） ---------- */
    const fireL = svgEl("circle", { cx: LX, cy: LY, r: 120, fill: "url(#rigFurn)" }, null);
    const fireR = svgEl("circle", { cx: RX, cy: RY, r: 120, fill: "url(#rigFurn)" }, null);
    const fireL2 = svgEl("circle", { cx: LX, cy: LY, r: 230, fill: "url(#rigWarm)" }, null);
    const fireR2 = svgEl("circle", { cx: RX, cy: RY, r: 230, fill: "url(#rigWarm)" }, null);
    machine.insertBefore(fireR2, machine.firstChild);
    machine.insertBefore(fireL2, machine.firstChild);
    machine.insertBefore(fireR, machine.firstChild);
    machine.insertBefore(fireL, machine.firstChild);

    /* ---------- 皮带 ---------- */
    belt.setAttribute(
      "d",
      `M ${LX} ${LY - R} L ${RX} ${RY - R} A ${R} ${R} 0 0 1 ${RX} ${RY + R} L ${LX} ${LY + R} A ${R} ${R} 0 0 1 ${LX} ${LY - R}`,
    );

    /* ---------- 压力表 ---------- */
    gaugeArc.setAttribute("d", "M -30.6 30.6 A 43.3 43.3 0 1 1 30.6 30.6");
    gaugeArc.setAttribute("pathLength", "100");
    gaugeArc.style.strokeDasharray = "0 100";
    for (let i = 0; i <= 10; i++) {
      const a = -135 + i * 27;
      const major = i % 5 === 0;
      const [x1, y1] = pol(0, 0, major ? 45 : 42, a + 90);
      const [x2, y2] = pol(0, 0, major ? 55 : 50, a + 90);
      svgEl(
        "line",
        { x1, y1, x2, y2, "stroke-width": major ? 1.2 : 0.7, opacity: major ? ".85" : ".4", style: "stroke: var(--brass-lit)" },
        gaugeTicks,
      );
    }

    const stationEls = Array.from(root.querySelectorAll<SVGAElement>("[data-rig-station]"));

    /* T18：静态模式（且非 reduce）下挂点不可见也不可点 → 从 Tab 序摘掉（看不见的链接
       不能留在焦点序里）；reduce 分支不动 tabIndex（其入口由 CSS §10 的 .rig-links 承接） */
    if (staticMode && !reduce) {
      stationEls.forEach((st) => st.setAttribute("tabindex", "-1"));
    }

    /* ---------- 状态 ---------- */
    let angle = 0;
    let boost = 0;
    let hoverSlow = false;
    let lastY = window.scrollY;
    let av = 0;
    let rafId = 0;
    let visible = true;
    const t0 = performance.now();
    let prev = t0;

    const onEnter = () => {
      hoverSlow = true;
    };
    const onLeave = () => {
      hoverSlow = false;
    };
    /* 键盘 Tab 进挂点时：如果机器还没升满（p < 0.4，挂点还透明），把页面滚到
       机器可见的位置（p≈0.55）—— 焦点不会落在一个看不见的链接上。
       机器已经可见时不滚动。 */
    const onFocusStation = () => {
      hoverSlow = true;
      /* T18：静态模式挂点不在 Tab 序（tabindex -1）/ 不可见，焦点不会落到挂点上 —— 不做滚动补偿 */
      if (staticMode) return;
      const top = heroK.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(1, heroK.offsetHeight - window.innerHeight);
      const pNow = clamp01((window.scrollY - top) / span);
      if (pNow < 0.4) {
        window.scrollTo({
          top: top + span * 0.55,
          behavior: reduce ? "auto" : "smooth",
        });
      }
    };
    stationEls.forEach((st) => {
      st.addEventListener("mouseenter", onEnter);
      st.addEventListener("mouseleave", onLeave);
      st.addEventListener("focus", onFocusStation);
      st.addEventListener("blur", onLeave);
    });

    const onScroll = () => {
      const y = window.scrollY;
      boost += (y - lastY) * 0.1;
      boost = Math.max(-10, Math.min(10, boost));
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---------- 画布粒子：烟 + 火星 ---------- */
    let W = 0;
    let H = 0;
    let smokeAcc = 0;
    let emberAcc = 0;
    const smoke: Array<{ x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; seed: number; a: number }> = [];
    const embers: Array<{ x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; seed: number }> = [];

    const resize = () => {
      const r = root.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      computeShowcase();
    };
    window.addEventListener("resize", resize);

    const svgToStage = (x: number, y: number) => {
      const m = svg.getScreenCTM();
      if (!m) return null;
      const sr = root.getBoundingClientRect();
      return { x: m.a * x + m.c * y + m.e - sr.left, y: m.b * x + m.d * y + m.f - sr.top };
    };

    const spawnSmoke = (src: { x: number; y: number }, speed: number) => {
      smoke.push({
        x: src.x + rand(-26, 26),
        y: src.y - rand(40, 130),
        vx: rand(-8, 8),
        vy: -rand(26, 54) - speed * 10,
        r: rand(14, 26),
        life: 0,
        max: rand(3.0, 5.0),
        seed: rand(0, 6.28),
        a: rand(0.55, 1),
      });
    };
    const spawnEmber = (src: { x: number; y: number }, speed: number) => {
      embers.push({
        x: src.x + rand(-40, 40),
        y: src.y + rand(-30, 30),
        vx: rand(-26, 26),
        vy: -rand(30, 80) - speed * 26,
        r: rand(1.2, 2.8),
        life: 0,
        max: rand(1.0, 2.4),
        seed: rand(0, 6.28),
      });
    };

    const drawFx = (dt: number, t: number, speed: number, sources: Array<{ x: number; y: number }>) => {
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      for (let i = smoke.length - 1; i >= 0; i--) {
        const p = smoke[i];
        p.life += dt;
        if (p.life >= p.max) {
          smoke.splice(i, 1);
          continue;
        }
        p.y += p.vy * dt;
        p.x += p.vx * dt + Math.sin(t * 1.1 + p.seed) * 10 * dt;
        p.r += 30 * dt;
        const k = 1 - p.life / p.max;
        const a = 0.2 * k * p.a * (0.6 + 0.4 * Math.min(1, speed / 260));
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        gr.addColorStop(0, `rgba(${fxSmoke1},${a.toFixed(4)})`);
        gr.addColorStop(0.55, `rgba(${fxSmoke2},${(a * 0.55).toFixed(4)})`);
        gr.addColorStop(1, `rgba(${fxSmoke3},0)`);
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "lighter";
      for (let i = embers.length - 1; i >= 0; i--) {
        const p = embers[i];
        p.life += dt;
        if (p.life >= p.max) {
          embers.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt + Math.sin(t * 3.1 + p.seed) * 14 * dt;
        p.y += p.vy * dt;
        p.vy += 18 * dt;
        const k = 1 - p.life / p.max;
        const fl = 0.55 + 0.45 * Math.sin(t * 18 + p.seed * 7);
        const a = Math.max(0, k * fl);
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        gr.addColorStop(0, `rgba(${fxEmber1},${(a * 0.95).toFixed(3)})`);
        gr.addColorStop(0.35, `rgba(${fxEmber2},${(a * 0.5).toFixed(3)})`);
        gr.addColorStop(1, `rgba(${fxEmber3},0)`);
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      const sp = Math.min(1, speed / 520);
      smokeAcc += dt * (26 + 34 * sp);
      while (smokeAcc >= 1) {
        smokeAcc -= 1;
        spawnSmoke(sources[Math.random() < 0.5 ? 0 : 1], speed);
      }
      emberAcc += dt * (16 + 52 * sp);
      while (emberAcc >= 1) {
        emberAcc -= 1;
        spawnEmber(sources[Math.random() < 0.5 ? 0 : 1], speed);
      }
      if (smoke.length > 190) smoke.splice(0, smoke.length - 190);
      if (embers.length > 240) embers.splice(0, embers.length - 240);
    };

    /* ---------- 主循环 ---------- */
    const gT = (cx: number, cy: number, ang: number, sc: number) =>
      `translate(${cx} ${cy}) scale(${sc.toFixed(4)}) rotate(${ang.toFixed(2)}) translate(${-cx} ${-cy})`;

    const frame = (now: number) => {
      rafId = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = (now - t0) / 1000;

      /* 开机点火：0→1 约 1.6s（reduced-motion 直接终态但轮不转） */
      const ignite = reduce ? 1 : clamp01(t / 1.6);
      const ig = easeOut(ignite);

      boost *= Math.exp(-dt * 2.4);

      let base: number;
      if (reduce) base = 0;
      else base = hoverSlow ? 0.06 : 0.9;
      base *= ig;

      const v = base + boost;
      av = v * 58;
      angle += av * dt;

      /* 滚动进度 p：以 .hero-k 自身在文档里的位置算（有行程时 260vh）；
         T17/T18 静态模式没有行程 → p 固定 0（起点落位：轮缘只露底边、挂点不出现），不随滚动变 */
      const top = heroK.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(1, heroK.offsetHeight - window.innerHeight);
      const p = staticMode ? 0 : reduce ? 0 : clamp01((window.scrollY - top) / span);

      /* 机器：首屏只露轮顶，向下滚升满整屏 */
      const k = easeOut(clamp01(p / 0.4));
      const s = 1.0 + 0.08 * easeOut(clamp01((p - 0.1) / 0.5));
      const so = reduce ? 1 : staticMode ? 0 : clamp01((p - 0.16) / 0.2);
      const sc = 1.0 + 0.06 * clamp01((p - 0.4) / 0.6);
      /* T19：静态展示姿态优先（缩小放进下半屏、整圆可见）；矮屏 / reduce / 有行程走 p 公式 */
      svg.style.transform =
        showcase && showTransform ? showTransform : `translate(0%, ${(50 * (1 - k)).toFixed(2)}%) scale(${sc.toFixed(4)})`;

      wheelL.setAttribute("transform", gT(LX, LY, angle, s));
      wheelR.setAttribute("transform", gT(RX, RY, -angle * 0.94, s));
      /* T26（12-27 老何）：小齿轮要咬住两边大轮 —— 「这个小齿轮没有接触到两边的大轮子，要接触到」。
         两轮中心相距 600、外圈半径 (R+1.5)·s → 齿顶到中心的空档 = 300 − (R+1.5)·s；
         齿轮齿顶画在 62（本体 52 + 齿高 10），按空档反算缩放，齿顶正好同时贴住左右两轮外圈。
         （原来用 0.5 + 0.5·grow 缩放：首屏 p=0 时 grow=0 → 只有 0.5，齿顶 31，离轮缘 80 差一大截。） */
      const gearScale = Math.max(0.2, (300 - (R + 1.5) * s) / 62);
      gear.setAttribute("transform", gT(600, 400, angle * 1.9, gearScale));
      beltGroup.setAttribute("transform", gT(600, 400, 0, s));
      belt.style.strokeDashoffset = String(-angle * 2.2);

      /* 转动拖影 */
      const blur = clamp01(Math.abs(av) / 520);
      const dAng = Math.min(11, Math.abs(av) * 0.022);
      ghostL.setAttribute("opacity", (blur * 0.55 * ig).toFixed(3));
      ghostR.setAttribute("opacity", (blur * 0.55 * ig).toFixed(3));
      ghostL.setAttribute("transform", gT(LX, LY, angle - dAng, s));
      ghostR.setAttribute("transform", gT(RX, RY, -angle * 0.94 + dAng, s));

      /* 炉火 */
      const heat = (0.55 + 0.16 * Math.sin(t * 3.4) + 0.1 * Math.sin(t * 7.7) + 0.25 * Math.min(1, Math.abs(av) / 420)) * ig;
      const fOp = clamp01(heat);
      fireL.setAttribute("opacity", fOp.toFixed(3));
      fireR.setAttribute("opacity", fOp.toFixed(3));
      fireL2.setAttribute("opacity", (fOp * 0.85).toFixed(3));
      fireR2.setAttribute("opacity", (fOp * 0.85).toFixed(3));
      const fr = 112 + 6 * Math.sin(t * 4.1) + 10 * Math.min(1, Math.abs(av) / 420);
      fireL.setAttribute("r", fr.toFixed(1));
      fireR.setAttribute("r", fr.toFixed(1));
      floorGlow.setAttribute("opacity", (0.5 + 0.35 * fOp).toFixed(3));

      /* 压力表：指针 = 滚动进度 + 抖动；reduced-motion / 静态模式不露面
         （静态模式 p=0 没有滚动行程，指针只会停在假读数上，误导 → 直接藏掉） */
      const jitter = Math.sin(t * 11) * 1.2 + Math.sin(t * 17.3) * 0.7;
      gauge.style.opacity = reduce || staticMode ? "0" : so.toFixed(3);
      gaugeNeedle.setAttribute("transform", `rotate(${(-135 + p * 270 + jitter * Math.min(1, Math.abs(av) / 400)).toFixed(1)})`);
      gaugeArc.style.strokeDasharray = `${(p * 100).toFixed(1)} 100`;
      gaugePct.textContent = p >= 0.985 ? "满压" : Math.round(p * 100) + "%";

      /* 挂点：p 0.16→0.36 浮现；reduced-motion 下 CSS 把这一层挂点隐藏（见文件头第 3 条），
         so 仍给 1 以免残留 opacity:0 影响「机器停着也能点」的语义。
         指针命中由 so 门控；键盘焦点一直可达（tabIndex=0），focus 时由 onFocusStation
         把页面滚到机器可见处 —— 见上面的 onFocusStation 注释 */
      stationEls.forEach((st) => {
        const el = st as SVGElement;
        el.style.opacity = so.toFixed(3);
        /* T18：静态模式 so=0 → opacity 0、pointerEvents none（挂点不入画、不入 Tab 序）；
           reduce 仍 so=1 保「机器停着也能点」的语义；有行程时按 so>0.6 门控 */
        el.style.pointerEvents = reduce || so > 0.6 ? "auto" : "none";
      });

      /* 粒子（reduced-motion 不画） */
      if (!reduce) {
        const srcL = svgToStage(LX, LY);
        const srcR = svgToStage(RX, RY);
        if (srcL && srcR) drawFx(dt, t, Math.abs(av), [srcL, srcR]);
      }

      rafId = window.requestAnimationFrame(frame);
    };

    /* 离开视口即暂停 rAF（省电、省帧） */
    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (ents) => {
          const vis = ents.some((e) => e.isIntersecting);
          if (vis === visible) return;
          visible = vis;
          if (visible && !rafId) {
            prev = performance.now();
            rafId = window.requestAnimationFrame(frame);
          }
        },
        { threshold: 0 },
      );
      io.observe(heroK);
    }

    resize();
    rafId = window.requestAnimationFrame(frame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (io) io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      stationEls.forEach((st) => {
        st.removeEventListener("mouseenter", onEnter);
        st.removeEventListener("mouseleave", onLeave);
        st.removeEventListener("focus", onFocusStation);
        st.removeEventListener("blur", onLeave);
      });
    };
    // stations 由页面在构建期传入（content 里读的 4 个名字），运行期不变
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="steam-rig" ref={rootRef}>
      <svg
        className="rig__svg"
        ref={svgRef}
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid meet"
        aria-label="夜炉里的两套双轮机器"
      >
        <defs>
          <radialGradient id="rigFurn" cx="50%" cy="50%" r="50%">
            <stop offset="0%" style={{ stopColor: "var(--fire-core)" }} stopOpacity=".95" />
            <stop offset="18%" style={{ stopColor: "var(--fire-1)" }} stopOpacity=".85" />
            <stop offset="42%" style={{ stopColor: "var(--fire-2)" }} stopOpacity=".55" />
            <stop offset="72%" style={{ stopColor: "var(--fire-3)" }} stopOpacity=".16" />
            <stop offset="100%" style={{ stopColor: "var(--fire-3)" }} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="rigWarm" cx="50%" cy="50%" r="50%">
            <stop offset="0%" style={{ stopColor: "var(--fire-warm)" }} stopOpacity=".3" />
            <stop offset="55%" style={{ stopColor: "var(--fire-2)" }} stopOpacity=".1" />
            <stop offset="100%" style={{ stopColor: "var(--fire-2)" }} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rigRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--brass-rim-hi)" }} />
            <stop offset="45%" style={{ stopColor: "var(--brass-mid)" }} />
            <stop offset="100%" style={{ stopColor: "var(--brass-lo)" }} />
          </linearGradient>
          <filter id="rigGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse ref={floorRef} cx="600" cy="650" rx="520" ry="70" fill="url(#rigWarm)" />

        <g ref={machineRef}>
          <g ref={beltGroupRef}>
            <path ref={beltRef} fill="none" strokeWidth="1.3" strokeDasharray="22 14" opacity=".85" style={{ stroke: "var(--brass-mid)" }} />
          </g>

          <g ref={ghostLRef} />
          <g ref={ghostRRef} />
          <g ref={wheelLRef} data-rig="wheel-l" />
          <g ref={wheelRRef} data-rig="wheel-r" />
          <g ref={gearRef} data-rig="gear" />

          <g ref={hubLRef} transform="translate(300 400)">
            <text className="rig-hubtext" x="0" y="-5" textAnchor="middle">
              家装双轮
            </text>
            <text className="rig-hubsub" x="0" y="13" textAnchor="middle">
              2026.02.04 起号
            </text>
          </g>
          <g ref={hubRRef} transform="translate(900 400)">
            <text className="rig-hubtext" x="0" y="-5" textAnchor="middle">
              AI 新媒体双轮
            </text>
            <text className="rig-hubsub" x="0" y="13" textAnchor="middle">
              3 门训练营 · 未开
            </text>
          </g>

          <g ref={gaugeRef} transform="translate(1090 132)">
            <circle r="50" strokeWidth="1" style={{ fill: "var(--rig-gauge)", stroke: "var(--brass-50)" }} />
            <path ref={gaugeArcRef} fill="none" strokeWidth="2.4" filter="url(#rigGlow)" style={{ stroke: "var(--ember)" }} />
            <g ref={gaugeTicksRef} />
            <line ref={gaugeNeedleRef} x1="0" y1="0" x2="0" y2="-38" strokeWidth="1.6" strokeLinecap="round" style={{ stroke: "var(--ink-hi)" }} />
            <circle r="3.4" style={{ fill: "var(--ember)" }} />
            <text ref={gaugePctRef} x="0" y="30" textAnchor="middle" fontSize="10.5" style={{ fill: "var(--rig-dim)" }}>
              0%
            </text>
            <text x="0" y="70" textAnchor="middle" fontSize="9.5" style={{ fill: "var(--dim)" }}>
              压力 · 滚动加煤
            </text>
          </g>

          {stations.map((st, i) => (
            <g key={st.href} transform={`translate(${STATION_POS[i][0]} ${STATION_POS[i][1]})`}>
              <a
                className="rig-station"
                data-rig-station=""
                href={st.href}
                tabIndex={0}
                aria-label={`${st.name} · ${st.tag}`}
                ref={(el) => {
                  stationRefs.current[i] = el;
                }}
              >
                <title>{`${st.name} · ${st.tag}`}</title>
                <rect x="-88" y="-27" width="176" height="54" rx="3" />
                <circle className="dot" cx="-74" cy="2" r="2.6" />
                <text x="-62" y="-2">
                  {st.name}
                </text>
                <text className="tag" x="-62" y="14">
                  {st.tag}
                </text>
              </a>
            </g>
          ))}
        </g>
      </svg>

      <canvas className="rig__fx" ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
