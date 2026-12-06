"use client";

import { useEffect, useRef, useState } from "react";
import { highlights } from "@/content/profile";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { CountUp } from "../fx/CountUp";
import { Reveal } from "../fx/Reveal";
import { useLenis } from "../fx/SmoothScroll";
import { Container, Eyebrow } from "../ui";

const STORY_MS = 5000;

/** Full-screen IG-style story viewer built on <dialog> (focus trap + Esc for free). */
function StoryViewer({ start, onClose }: { start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(start);
  const [s, setS] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<{ y: number; t: number } | null>(null);
  const hl = highlights[h];
  const story = hl.stories[s];

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    d.showModal();
    if (!prefersReducedMotion()) gsap.fromTo(card.current, { scale: 0.85, opacity: 0, y: 40 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.6)" });
    return () => d.close();
  }, []);

  const next = () => {
    if (s < hl.stories.length - 1) setS(s + 1);
    else if (h < highlights.length - 1) {
      setH(h + 1);
      setS(0);
    } else onClose();
  };
  const prev = () => {
    if (s > 0) setS(s - 1);
    else if (h > 0) {
      setH(h - 1);
      setS(highlights[h - 1].stories.length - 1);
    }
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-label={`${hl.label} story`}
      data-no-ripple
      data-lenis-prevent
      className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-fg/70 backdrop:backdrop-blur-md"
    >
      <div className="grid h-full w-full place-items-center p-3" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div
          ref={card}
          className="relative flex aspect-[9/16] max-h-[92svh] w-[min(420px,100%)] select-none flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br from-pink via-[#ff7ab8] to-blush p-4 text-white shadow-2xl"
          onPointerDown={() => setPaused(true)}
          onPointerUp={() => setPaused(false)}
          onPointerLeave={() => setPaused(false)}
          onTouchStart={(e) => (touch.current = { y: e.touches[0].clientY, t: Date.now() })}
          onTouchEnd={(e) => {
            const t = touch.current;
            if (t && e.changedTouches[0].clientY - t.y > 80) onClose();
          }}
        >
          <div aria-hidden className="dots absolute inset-0 opacity-40" />
          {/* Progress bars */}
          <div className="relative flex gap-1">
            {hl.stories.map((st, i) => (
              <span key={st.title} className="h-1 flex-1 overflow-hidden rounded-full bg-white/40">
                {i < s && <span className="block h-full w-full bg-white" />}
                {i === s && (
                  <span
                    key={`${h}-${s}`}
                    className="story-fill block h-full bg-white"
                    style={{ animationDuration: `${STORY_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
                    onAnimationEnd={next}
                  />
                )}
              </span>
            ))}
          </div>
          <div className="relative mt-3 flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-white text-lg">{hl.emoji}</span>
            <span className="text-sm font-semibold">{hl.label}</span>
            <span className="text-sm opacity-75">{story.period}</span>
            <button
              type="button"
              onClick={onClose}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Close story"
              className="ml-auto grid size-9 place-items-center rounded-full text-2xl hover:bg-white/20"
            >
              ×
            </button>
          </div>

          <div key={`${h}-${s}`} className="relative flex flex-1 flex-col items-center justify-center px-4 text-center">
            <div className="text-7xl drop-shadow-lg">{hl.emoji}</div>
            <p className="mt-6 font-mono text-sm uppercase tracking-[0.25em] opacity-85">{story.org}</p>
            <h3 className="mt-3 font-display text-4xl font-semibold italic leading-tight">{story.title}</h3>
            <p className="mt-4 inline-block rotate-[-2deg] rounded-xl bg-white px-4 py-2 text-sm font-semibold text-pink-deep shadow-lg">
              {story.note}
            </p>
          </div>

          {/* Tap zones */}
          <button type="button" aria-label="Previous story" onClick={prev} className="absolute bottom-0 left-0 top-20 w-1/3" />
          <button type="button" aria-label="Next story" onClick={next} className="absolute bottom-0 right-0 top-20 w-1/3" />
          <p className="relative text-center font-mono text-[13px] uppercase tracking-widest opacity-75">
            tap sides to skip · hold to pause
          </p>
        </div>
      </div>
    </dialog>
  );
}

export function StoryHighlights() {
  const [open, setOpen] = useState<number | null>(null);
  const lenis = useLenis();
  const total = highlights.reduce((n, h) => n + h.stories.length, 0);

  useEffect(() => {
    if (open === null) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [open, lenis]);

  return (
    <section id="campus" className="relative py-28 sm:py-36">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Campus life · story highlights</Eyebrow>
            <h2 className="mt-4 font-display text-5xl font-semibold italic leading-[1] sm:text-7xl">
              Off-campus? <span className="not-italic text-pink">Never.</span>
            </h2>
            <p className="mt-4 max-w-lg text-fg-dim">
              Fundraising, MC-ing, PR, budgets and conferences. Tap a highlight to watch the story.
            </p>
          </div>
          <dl className="flex gap-8">
            <div>
              <dd className="font-display text-5xl font-semibold text-pink">
                <CountUp value={String(total)} />
              </dd>
              <dt className="font-mono text-[13px] uppercase tracking-widest text-fg-dim">Roles</dt>
            </div>
            <div>
              <dd className="font-display text-5xl font-semibold text-pink">
                <CountUp value="3" />
              </dd>
              <dt className="font-mono text-[13px] uppercase tracking-widest text-fg-dim">Years active</dt>
            </div>
          </dl>
        </div>

        <Reveal className="mt-14 flex flex-wrap justify-center gap-6 sm:justify-start sm:gap-10" y={40}>
          {highlights.map((h, i) => (
            <button
              key={h.label}
              type="button"
              onClick={() => setOpen(i)}
              data-cursor="Watch"
              className="group flex flex-col items-center gap-3"
            >
              <span className="story-ring grid size-24 place-items-center rounded-full p-[3px] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110 group-active:scale-95 sm:size-28">
                <span className="grid size-full place-items-center rounded-full bg-white p-1">
                  <span className="grid size-full place-items-center rounded-full bg-bg-2 text-4xl transition-transform duration-500 group-hover:scale-125">
                    {h.emoji}
                  </span>
                </span>
              </span>
              <span className="text-sm font-semibold">{h.label}</span>
            </button>
          ))}
        </Reveal>
      </Container>
      {open !== null && <StoryViewer start={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
