"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { studio } from "@/content/profile";
import { gsap, isFinePointer, prefersReducedMotion } from "@/lib/motion";
import { PhotoStack, type Photo } from "../fx/PhotoStack";
import { Reveal } from "../fx/Reveal";
import { Container, Eyebrow } from "../ui";

const photos: Photo[] = studio.map((s) => ({ src: s.src, alt: s.caption, caption: s.caption, width: 900, height: 1200 }));

function Wave() {
  return (
    <span aria-hidden className="flex h-4 items-end gap-[3px]">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="wave-bar block h-full w-[3px] rounded-full bg-white" style={{ animationDelay: `${i * -0.18}s` }} />
      ))}
    </span>
  );
}

/** A 9:16 "reel" card that tilts toward the pointer. */
function Reel({ item, i }: { item: (typeof studio)[number]; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFinePointer() || prefersReducedMotion() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(ref.current, { rotateY: px * 18, rotateX: -py * 18, scale: 1.04, duration: 0.4, ease: "power3.out" });
  };
  const reset = () => ref.current && gsap.to(ref.current, { rotateY: 0, rotateX: 0, scale: 1, duration: 0.8, ease: "elastic.out(1, 0.5)" });

  return (
    <div data-reel className="shrink-0 snap-center [perspective:900px]">
      <div
        ref={ref}
        tabIndex={0}
        onPointerMove={tilt}
        onPointerLeave={reset}
        data-cursor="Play"
        draggable={false}
        className="group relative aspect-[9/16] w-[62vw] select-none max-w-[260px] overflow-hidden rounded-[1.75rem] shadow-[0_30px_50px_-25px_rgba(224,40,127,.7)] ring-4 ring-white will-change-transform"
      >
        <Image src={item.src} alt={item.caption} fill unoptimized sizes="260px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-fg/70 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 font-mono text-[13px] uppercase tracking-widest text-pink-deep">
          {item.tag}
        </span>
        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 text-white">
          <span className="text-center text-[13px] font-semibold">♥<br />{((i + 2) * 1.3).toFixed(1)}k</span>
          <span className="text-center text-[13px] font-semibold">💬<br />{(i + 1) * 87}</span>
          <span className="text-center text-[13px] font-semibold">↗<br />{(i + 3) * 21}</span>
        </div>
        <div className="absolute inset-x-3 bottom-3 text-white">
          <p className="text-sm font-semibold">{item.caption}</p>
          <div className="mt-2 flex items-center gap-2 font-mono text-[13px] uppercase tracking-widest opacity-90">
            <Wave />
            <span className="truncate">original sound · davina</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Horizontal reel carousel. Touch swipes natively; a mouse can drag it (DevTools phone mode
 * and desktops), and the arrow buttons step one card at a time.
 */
function ReelRow() {
  const scroller = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () =>
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    let drag: { x: number; left: number; moved: boolean } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: el.scrollLeft, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true;
        el.style.scrollSnapType = "none";
        el.setPointerCapture(e.pointerId);
      }
      if (drag.moved) el.scrollLeft = drag.left - dx;
    };
    const up = () => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      if (!moved) return;
      // Snap to the nearest card once the drag ends.
      const card = el.querySelector<HTMLElement>("[data-reel]");
      const step = card ? card.offsetWidth + 20 : el.clientWidth;
      const left = el.scrollLeft;
      el.style.scrollSnapType = "";
      el.scrollLeft = left;
      el.scrollTo({ left: Math.round(left / step) * step, behavior: "smooth" });
      // Swallow the click that follows a drag.
      el.addEventListener("click", (ev) => ev.stopPropagation(), { capture: true, once: true });
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = scroller.current;
    const card = el?.querySelector<HTMLElement>("[data-reel]");
    if (!el) return;
    el.scrollBy({ left: dir * (card ? card.offsetWidth + 20 : el.clientWidth * 0.8), behavior: "smooth" });
  };

  const btn =
    "grid size-12 place-items-center rounded-full border-2 border-fg bg-white text-lg transition-all hover:bg-fg hover:text-white disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-fg";

  return (
    <div className="mt-14">
      <div
        ref={scroller}
        data-no-ripple
        data-cursor="Drag"
        className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
      >
        <Reveal className="mx-auto flex w-max gap-5 px-4 pb-8 pt-4 sm:px-8" y={80}>
          {studio.map((s, i) => (
            <Reel key={s.src} item={s} i={i} />
          ))}
        </Reveal>
      </div>
      <div className="flex items-center justify-center gap-4">
        <button type="button" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous reel" className={btn}>
          ←
        </button>
        <p className="font-mono text-[13px] uppercase tracking-[0.2em] text-fg-dim">Swipe for more</p>
        <button type="button" onClick={() => step(1)} disabled={edge.end} aria-label="Next reel" className={btn}>
          →
        </button>
      </div>
    </div>
  );
}

export function Studio() {
  return (
    <section id="studio" className="relative overflow-hidden bg-bg-2 py-28 sm:py-36">
      <Container>
        <Eyebrow>Content studio</Eyebrow>
        <h2 className="mt-4 max-w-3xl font-display text-5xl font-semibold italic leading-[1] sm:text-7xl">
          Concept, shoot, edit, <span className="not-italic text-pink">post.</span>
        </h2>
        <p className="mt-4 max-w-lg text-fg-dim">
          A peek at the kind of content I make for Instagram and TikTok. Hover a reel to play its sound, or flip through the photo dump.
        </p>
      </Container>

      <ReelRow />

      <Container className="mt-16 grid items-center gap-12 md:grid-cols-2">
        <div>
          <p className="font-mono text-[13px] uppercase tracking-[0.2em] text-pink-deep">Photo dump 📸</p>
          <h3 className="mt-3 font-display text-4xl font-semibold italic leading-tight sm:text-5xl">Behind every post is a lot of BTS.</h3>
          <ul className="mt-6 space-y-3 text-fg-dim">
            <li>♥ Content ideas and monthly content planning</li>
            <li>♥ On-set video shooting for artists and releases</li>
            <li>♥ Editing short-form video for Reels and TikTok</li>
            <li>♥ Tracking engagement and growing the brand</li>
          </ul>
        </div>
        <PhotoStack photos={photos} accent="#ffc8e1" />
      </Container>
    </section>
  );
}
