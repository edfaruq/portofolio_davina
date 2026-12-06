"use client";

import { useEffect, useRef, useState } from "react";
import { confetti } from "./Confetti";
import { heartPath } from "./Ripples";

const DURATION = 15;
const BEST_KEY = "like-rush-best";

type Drop = { x: number; y: number; v: number; s: number; kind: "pink" | "gold" | "grey"; pop: number; wob: number };

function readBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}

/**
 * "Like Rush": a 15-second mini game. Tap falling hearts for likes:
 * pink +1, gold +5, grey (a dislike) −3.
 */
export function LikeRush() {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"idle" | "play" | "over">("idle");
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(DURATION);
  const [best, setBest] = useState(0);
  const drops = useRef<Drop[]>([]);
  const scoreRef = useRef(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setBest(readBest()));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (state !== "play") return;
    const canvas = cv.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    drops.current = [];
    scoreRef.current = 0;
    const start = performance.now();
    let last = start;
    let spawn = 0;
    let raf = 0;

    const loop = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const elapsed = (now - start) / 1000;
      const left = Math.max(0, DURATION - elapsed);
      setTime(Math.ceil(left));
      if (left <= 0) {
        setState("over");
        return;
      }
      // Gets faster as time runs out.
      spawn -= dt;
      if (spawn <= 0) {
        spawn = 420 - elapsed * 18;
        const r = Math.random();
        drops.current.push({
          x: 70 + Math.random() * (w - 140),
          y: -70,
          v: 0.12 + Math.random() * 0.1 + elapsed * 0.012,
          s: 42 + Math.random() * 18,
          kind: r < 0.1 ? "gold" : r < 0.25 ? "grey" : "pink",
          pop: 0,
          wob: Math.random() * 6,
        });
      }
      ctx.clearRect(0, 0, w, h);
      drops.current = drops.current.filter((d) => d.y < h + 90 && d.pop < 1);
      for (const d of drops.current) {
        if (d.pop > 0) d.pop += dt / 250;
        else d.y += d.v * dt;
        d.wob += dt / 300;
        const x = d.x + Math.sin(d.wob) * 8;
        const s = d.s * (1 + d.pop * 0.8);
        ctx.globalAlpha = 1 - d.pop;
        // White hearts with a deep pink outline stand out on the pink footer.
        ctx.fillStyle = d.kind === "gold" ? "#ffc300" : d.kind === "grey" ? "#6b5662" : "#ffffff";
        ctx.strokeStyle = d.kind === "gold" ? "#b7791f" : d.kind === "grey" ? "#3d2a35" : "#e0287f";
        ctx.lineWidth = 3;
        ctx.lineJoin = "round";
        ctx.shadowColor = "rgba(120, 10, 60, 0.35)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
        heartPath(ctx, x, d.y, s);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.stroke();
        const label = d.kind === "gold" ? "+5" : d.kind === "grey" ? "−3" : "+1";
        ctx.fillStyle = d.kind === "pink" ? "#e0287f" : "#ffffff";
        ctx.font = `bold ${Math.round(s * 0.5)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, x, d.y - s * 0.15);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const hit = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      for (const d of drops.current) {
        if (d.pop > 0) continue;
        const x = d.x + Math.sin(d.wob) * 8;
        if (Math.hypot(px - x, py - (d.y - d.s * 0.2)) < d.s * 1.1) {
          d.pop = 0.01;
          scoreRef.current += d.kind === "gold" ? 5 : d.kind === "grey" ? -3 : 1;
          setScore(scoreRef.current);
          break;
        }
      }
    };
    canvas.addEventListener("pointerdown", hit);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", hit);
      window.removeEventListener("resize", resize);
    };
  }, [state]);

  useEffect(() => {
    if (state !== "over") return;
    const s = scoreRef.current;
    if (s > readBest()) {
      try { localStorage.setItem(BEST_KEY, String(s)); } catch {}
      const id = requestAnimationFrame(() => setBest(s));
      const r = wrap.current?.getBoundingClientRect();
      if (r) confetti(r.left + r.width / 2, r.top + r.height / 2);
      return () => cancelAnimationFrame(id);
    }
  }, [state]);

  const play = () => {
    setScore(0);
    setTime(DURATION);
    setState("play");
  };

  return (
    <div ref={wrap} data-no-ripple className="relative overflow-hidden rounded-[2rem] border-2 border-white/60 bg-white/20">
      <div className="flex items-center justify-between px-5 py-3 font-mono text-base font-medium uppercase tracking-widest">
        <span>♥ {score} likes</span>
        <span>{state === "play" ? `${time}s` : `Best ${best}`}</span>
      </div>
      <canvas ref={cv} className="block h-80 w-full touch-none sm:h-96" aria-label="Like Rush game area" />
      {state !== "play" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="font-display text-5xl font-semibold italic">
            {state === "over" ? `${score} likes!` : "Like Rush"}
          </p>
          <p className="max-w-xs text-base opacity-95">
            {state === "over"
              ? score >= best && score > 0 ? "New high score! You're going viral ✨" : "Not bad! Try for more likes?"
              : "Tap the falling hearts in 15 seconds. White +1, gold +5, grey −3."}
          </p>
          <button
            type="button"
            onClick={play}
            className="mt-2 rounded-full bg-white px-7 py-4 font-mono text-sm font-medium uppercase tracking-widest text-pink-deep transition-transform hover:scale-105 active:scale-95"
          >
            {state === "over" ? "Play again" : "Start ♥"}
          </button>
        </div>
      )}
    </div>
  );
}
