"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { heartPath } from "./Ripples";

const COLORS = ["#ff4fa3", "#ff7ab8", "#ffc8e1", "#e0287f", "#ffffff", "#ffd1e6"];

/** Fire a confetti burst from a screen point. */
export function confetti(x: number, y: number) {
  window.dispatchEvent(new CustomEvent("fx:confetti", { detail: { x, y } }));
}

/** Make it rain hearts across the whole screen. */
export function heartRain() {
  window.dispatchEvent(new Event("fx:rain"));
}

type P = {
  x: number; y: number; vx: number; vy: number; rot: number; vr: number;
  w: number; h: number; c: string; kind: "paper" | "heart"; life: number; g: number; drag: number;
};

/** One full-screen canvas that renders confetti and heart rain on demand. Idle = no frames. */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || prefersReducedMotion()) return;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let parts: P[] = [];
    let raf = 0;
    const resize = () => {
      cv.width = innerWidth * dpr;
      cv.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const frame = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 60);
      for (const p of parts) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 0.004;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.fillStyle = p.c;
        if (p.kind === "heart") {
          heartPath(ctx, 0, 0, p.w);
          ctx.fill();
        } else {
          // Flutter: squash the paper on one axis.
          ctx.scale(1, Math.cos(p.rot * 3));
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      raf = parts.length ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onBurst = (e: Event) => {
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      for (let i = 0; i < 90; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.2;
        const v = 6 + Math.random() * 11;
        const heart = Math.random() < 0.3;
        parts.push({
          x, y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 0.3,
          w: heart ? 6 + Math.random() * 6 : 6 + Math.random() * 6,
          h: 10 + Math.random() * 8,
          c: COLORS[i % COLORS.length],
          kind: heart ? "heart" : "paper",
          life: 1.2,
          g: 0.28,
          drag: 0.975,
        });
      }
      kick();
    };

    const onRain = () => {
      for (let i = 0; i < 120; i++) {
        parts.push({
          x: Math.random() * innerWidth,
          y: -20 - Math.random() * innerHeight * 0.8,
          vx: (Math.random() - 0.5) * 1.5,
          vy: 2 + Math.random() * 3,
          rot: (Math.random() - 0.5) * 0.6,
          vr: (Math.random() - 0.5) * 0.04,
          w: 7 + Math.random() * 12,
          h: 0,
          c: COLORS[i % 4],
          kind: "heart",
          life: 3,
          g: 0.02,
          drag: 0.995,
        });
      }
      kick();
    };

    window.addEventListener("fx:confetti", onBurst);
    window.addEventListener("fx:rain", onRain);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("fx:confetti", onBurst);
      window.removeEventListener("fx:rain", onRain);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[95] h-full w-full" />;
}
