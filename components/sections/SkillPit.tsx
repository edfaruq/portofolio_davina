"use client";

import { useEffect, useRef, useState } from "react";
import { skills } from "@/content/profile";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { Marquee } from "../fx/Marquee";
import { Container, Eyebrow } from "../ui";

const STYLES = [
  "bg-pink text-white",
  "bg-white text-fg ring-2 ring-pink",
  "bg-blush text-fg",
  "bg-fg text-white",
  "bg-[#ff7ab8] text-white",
  "bg-white text-pink-deep ring-2 ring-blush",
];

type B = { x: number; y: number; vx: number; vy: number; r: number; held: boolean };

/**
 * Skill bubbles with tiny 2D physics: they drop in when the section appears,
 * bump into each other, and can be grabbed and flung.
 */
export function SkillPit() {
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const bodies = useRef<B[]>([]);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      const id = requestAnimationFrame(() => setStill(true));
      return () => cancelAnimationFrame(id);
    }
    const host = box.current!;
    let W = host.clientWidth;
    let H = host.clientHeight;
    const scale = () => gsap.utils.clamp(0.62, 1, W / 1000);
    const radius = (i: number) => (48 + skills[i].length * 1.7) * scale();

    bodies.current = skills.map((_, i) => ({
      x: radius(i) + Math.random() * (W - radius(i) * 2),
      y: -150 - i * 90,
      vx: (Math.random() - 0.5) * 4,
      vy: 0,
      r: radius(i),
      held: false,
    }));
    const place = () =>
      bodies.current.forEach((b, i) => {
        const el = els.current[i];
        if (!el) return;
        el.style.width = el.style.height = `${b.r * 2}px`;
        el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${(b.x / b.r) * 12}deg)`;
      });
    place();

    let running = false;
    let drag: { i: number; ox: number; oy: number; lx: number; ly: number; lt: number } | null = null;

    const step = (_t: number, dtMs: number) => {
      const dt = Math.min(dtMs, 32) / 16.67;
      const bs = bodies.current;
      for (const b of bs) {
        if (b.held) continue;
        b.vy += 0.45 * dt;
        b.vx *= 0.995;
        b.vy *= 0.995;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y + b.r > H) { b.y = H - b.r; b.vy *= -0.45; b.vx *= 0.9; }
        if (b.x - b.r < 0) { b.x = b.r; b.vx *= -0.6; }
        if (b.x + b.r > W) { b.x = W - b.r; b.vx *= -0.6; }
      }
      // A few relaxation passes keep the pile stable.
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < bs.length; i++) {
          for (let j = i + 1; j < bs.length; j++) {
            const a = bs[i];
            const c = bs[j];
            const dx = c.x - a.x;
            const dy = c.y - a.y;
            const d = Math.hypot(dx, dy) || 0.01;
            const min = a.r + c.r;
            if (d >= min) continue;
            const nx = dx / d;
            const ny = dy / d;
            const push = (min - d) / 2;
            const wa = a.held ? 0 : c.held ? 2 : 1;
            const wc = c.held ? 0 : a.held ? 2 : 1;
            a.x -= nx * push * wa;
            a.y -= ny * push * wa;
            c.x += nx * push * wc;
            c.y += ny * push * wc;
            const rel = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
            if (rel < 0) {
              const imp = -rel * 0.8;
              if (!a.held) { a.vx -= nx * imp * 0.5; a.vy -= ny * imp * 0.5; }
              if (!c.held) { c.vx += nx * imp * 0.5; c.vy += ny * imp * 0.5; }
            }
          }
        }
      }
      place();
    };

    const startSim = () => {
      if (running) return;
      running = true;
      gsap.ticker.add(step);
    };
    const stopSim = () => {
      running = false;
      gsap.ticker.remove(step);
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? startSim() : stopSim()), { threshold: 0.15 });
    io.observe(host);

    const ro = new ResizeObserver(() => {
      W = host.clientWidth;
      H = host.clientHeight;
      bodies.current.forEach((b, i) => {
        b.r = radius(i);
        b.x = gsap.utils.clamp(b.r, W - b.r, b.x);
      });
    });
    ro.observe(host);

    const local = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      const i = els.current.findIndex((el) => el && el.contains(e.target as Node));
      if (i < 0) return;
      const p = local(e);
      const b = bodies.current[i];
      b.held = true;
      b.vx = b.vy = 0;
      drag = { i, ox: b.x - p.x, oy: b.y - p.y, lx: p.x, ly: p.y, lt: e.timeStamp };
      host.setPointerCapture(e.pointerId);
      els.current[i]!.style.zIndex = "5";
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const p = local(e);
      const b = bodies.current[drag.i];
      const dt = Math.max(e.timeStamp - drag.lt, 1) / 16.67;
      b.vx = (p.x - drag.lx) / dt;
      b.vy = (p.y - drag.ly) / dt;
      b.x = gsap.utils.clamp(b.r, W - b.r, p.x + drag.ox);
      b.y = gsap.utils.clamp(b.r, H - b.r, p.y + drag.oy);
      drag.lx = p.x;
      drag.ly = p.y;
      drag.lt = e.timeStamp;
    };
    const up = () => {
      if (!drag) return;
      const b = bodies.current[drag.i];
      b.held = false;
      b.vx = gsap.utils.clamp(-40, 40, b.vx);
      b.vy = gsap.utils.clamp(-40, 40, b.vy);
      els.current[drag.i]!.style.zIndex = "";
      drag = null;
    };
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointercancel", up);

    return () => {
      stopSim();
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
    };
  }, []);

  const shake = () => {
    bodies.current.forEach((b) => {
      b.vy = -12 - Math.random() * 14;
      b.vx = (Math.random() - 0.5) * 24;
    });
  };

  return (
    <section id="skills" className="relative overflow-hidden py-28 sm:py-36">
      <Marquee speed={50} className="-rotate-2 border-y-2 border-fg bg-pink py-4 text-white">
        {skills.map((s) => (
          <span key={s} className="flex items-center gap-6 pr-6 font-display text-3xl font-semibold italic sm:text-4xl">
            {s} <span aria-hidden>✦</span>
          </span>
        ))}
      </Marquee>

      <div data-nav-anchor className="mt-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Skills · the bubble pit</Eyebrow>
            <h2 className="mt-4 font-display text-5xl font-semibold italic leading-[1] sm:text-7xl">
              Grab a skill, <span className="not-italic text-pink">toss it.</span>
            </h2>
          </div>
          {!still && (
            <button
              type="button"
              onClick={shake}
              className="rounded-full border-2 border-fg bg-white px-6 py-3 font-mono text-[13px] font-medium uppercase tracking-widest transition-colors hover:bg-fg hover:text-white active:scale-95"
            >
              Shake it up 🫧
            </button>
          )}
        </div>

        {still ? (
          <ul className="mt-12 flex flex-wrap gap-3">
            {skills.map((s, i) => (
              <li key={s} className={`rounded-full px-5 py-3 font-semibold ${STYLES[i % STYLES.length]}`}>
                {s}
              </li>
            ))}
          </ul>
        ) : (
          <div
            ref={box}
            data-no-ripple
            className="relative mt-10 h-[clamp(400px,calc(100svh-290px),560px)] touch-none overflow-hidden rounded-[2.5rem] border-2 border-dashed border-blush bg-white/60"
            role="list"
            aria-label="Skills"
          >
            {skills.map((s, i) => (
              <div
                key={s}
                ref={(el) => {
                  els.current[i] = el;
                }}
                role="listitem"
                data-grab
                className={`absolute left-0 top-0 grid select-none place-items-center rounded-full p-3 text-center text-[15px] font-bold leading-tight shadow-[0_14px_30px_-14px_rgba(224,40,127,.7)] will-change-transform sm:text-[15px] ${STYLES[i % STYLES.length]}`}
              >
                {s}
              </div>
            ))}
          </div>
        )}
      </Container>
      </div>
    </section>
  );
}
