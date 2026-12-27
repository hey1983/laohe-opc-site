"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 声音开关：炉火嗡鸣（46Hz 锯齿 → 170Hz 低通）+ 低噪底 + 棘轮（430ms 随机一击）。
 *
 * 口径（规范 §8 #14 / §11.6）：
 *   · 默认关，不自动播放、不自动 resume()；只认这一次按钮点击
 *   · 原型 v4 的 firstGesture()（首次滚动/点击自动出声）已删 —— 不做「自己响」
 *   · aria-pressed 同步状态；文字在「声音：关 · 点开听炉火」/「声音：开 · 炉火」间切
 *   · 关掉即 suspend()，下次点开再 resume()
 */

type AudioGraph = {
  ctx: AudioContext;
  humGain: GainNode;
  hum: OscillatorNode;
  noiseGain: GainNode;
  clankTimer: number;
};

export function SoundToggle() {
  const [on, setOn] = useState(false);
  const graphRef = useRef<AudioGraph | null>(null);

  const ensureGraph = (): AudioGraph | null => {
    if (graphRef.current) return graphRef.current;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();

    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 46;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 170;
    lp.Q.value = 2.5;
    const humGain = ctx.createGain();
    humGain.gain.value = 0;
    osc.connect(lp).connect(humGain).connect(ctx.destination);
    osc.start();

    // 低噪底：炉火呼呼声
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * 0.6;
    const nsrc = ctx.createBufferSource();
    nsrc.buffer = noiseBuf;
    nsrc.loop = true;
    const nbp = ctx.createBiquadFilter();
    nbp.type = "lowpass";
    nbp.frequency.value = 420;
    nbp.Q.value = 0.6;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.05;
    nsrc.connect(nbp).connect(noiseGain).connect(ctx.destination);
    nsrc.start();

    // 棘轮：每 430ms 一枚带通噪声
    const clankTimer = window.setInterval(() => {
      const g = graphRef.current;
      if (!g || g.ctx.state !== "running") return;
      const dur = 0.05;
      const buf = g.ctx.createBuffer(1, Math.floor(g.ctx.sampleRate * dur), g.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const src = g.ctx.createBufferSource();
      src.buffer = buf;
      const bp = g.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1300 + Math.random() * 300;
      bp.Q.value = 6;
      const gain = g.ctx.createGain();
      gain.gain.value = 0.05;
      src.connect(bp).connect(gain).connect(g.ctx.destination);
      src.start();
    }, 430);

    graphRef.current = { ctx, humGain, hum: osc, noiseGain, clankTimer };
    return graphRef.current;
  };

  const toggle = () => {
    setOn((prev) => {
      const next = !prev;
      const g = ensureGraph();
      if (g) {
        if (next) {
          void g.ctx.resume();
          g.humGain.gain.setTargetAtTime(0.03, g.ctx.currentTime, 0.12);
        } else {
          g.humGain.gain.setTargetAtTime(0, g.ctx.currentTime, 0.12);
          window.setTimeout(() => {
            const cur = graphRef.current;
            if (cur && cur.ctx.state === "running") void cur.ctx.suspend();
          }, 260);
        }
      }
      return next;
    });
  };

  useEffect(
    () => () => {
      const g = graphRef.current;
      if (!g) return;
      window.clearInterval(g.clankTimer);
      try {
        g.hum.stop();
        void g.ctx.close();
      } catch {
        /* 已关闭 */
      }
      graphRef.current = null;
    },
    [],
  );

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-pressed={on}
      onClick={toggle}
    >
      {on ? "声音：开 · 炉火" : "声音：关 · 点开听炉火"}
    </button>
  );
}
