"use client";

import { useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";

const steps = ["Brewing ideas", "Setting up the ring light", "Editing the reel", "Posting!"];

function announceLoaded() {
  (window as unknown as { __loaded?: boolean }).__loaded = true;
  window.dispatchEvent(new Event("app:loaded"));
}

/** IG-story style intro: segmented progress bars, a beating heart and a like counter, then pink curtains lift. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      let seen = false;
      try { seen = sessionStorage.getItem("seen-intro") === "1"; } catch {}

      if (prefersReducedMotion()) {
        setDone(true);
        announceLoaded();
        return;
      }
      const counter = { v: 0 };
      const bars = gsap.utils.toArray<HTMLElement>(".pl-bar");
      const tl = gsap.timeline({
        onComplete: () => {
          try { sessionStorage.setItem("seen-intro", "1"); } catch {}
          setDone(true);
        },
      });
      const bail = window.setTimeout(() => tl.progress(1), seen ? 3000 : 6000);
      gsap.to(".pl-heart", { scale: 1.18, duration: 0.35, ease: "power2.inOut", yoyo: true, repeat: -1 });
      tl.to(counter, {
        v: 100,
        duration: seen ? 0.5 : 2.2,
        ease: "power2.inOut",
        onUpdate: () => {
          const p = counter.v / 100;
          if (num.current) num.current.textContent = `${Math.round(counter.v)}%`;
          const i = Math.min(steps.length - 1, Math.floor(p * steps.length));
          if (status.current) status.current.textContent = steps[i];
          bars.forEach((b, k) => gsap.set(b, { scaleX: gsap.utils.clamp(0, 1, p * bars.length - k) }));
        },
      })
        .to(".pl-meta", { opacity: 0, scale: 0.9, duration: 0.4, ease: "back.in(2)" })
        .add(announceLoaded)
        .to(".pl-panel", {
          yPercent: -100,
          duration: 1,
          ease: "expo.inOut",
          stagger: { each: 0.06, from: "center" },
        }, "<");
      return () => window.clearTimeout(bail);
    },
    { scope: root },
  );

  if (done) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[90] flex" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className={`pl-panel h-full flex-1 ${i % 2 ? "bg-pink" : "bg-[#ff62ad]"}`} />
      ))}
      <div className="pl-meta absolute inset-0 flex flex-col p-5 text-white sm:p-8">
        <div className="flex gap-1.5">
          {steps.map((s) => (
            <span key={s} className="h-1 flex-1 overflow-hidden rounded-full bg-white/35">
              <span className="pl-bar block h-full origin-left scale-x-0 rounded-full bg-white" />
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3 font-mono text-[13px] uppercase tracking-widest">
          <span className="grid size-8 place-items-center rounded-full bg-white font-display text-base normal-case text-pink">D</span>
          <span>davina</span>
          <span className="opacity-70">· now</span>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <svg className="pl-heart size-28 drop-shadow-[0_12px_30px_rgba(0,0,0,.15)] sm:size-36" viewBox="0 0 32 32">
            <path d="M16 28s-11-6.8-11-14.5A6.2 6.2 0 0 1 16 9.3a6.2 6.2 0 0 1 11 4.2C27 21.2 16 28 16 28z" fill="#fff" />
          </svg>
          <span ref={num} className="font-display text-[22vw] font-semibold italic leading-none sm:text-[12vw]">
            0%
          </span>
          <span ref={status} className="font-mono text-[13px] uppercase tracking-[0.25em]">{steps[0]}</span>
        </div>
      </div>
    </div>
  );
}
