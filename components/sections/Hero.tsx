"use client";

import { useRef } from "react";
import { profile } from "@/content/profile";
import { Draggable, gsap, onLoaded, prefersReducedMotion, useGSAP } from "@/lib/motion";
import { BubbleField } from "../fx/BubbleField";
import { Magnetic } from "../fx/Magnetic";
import { scrollToSection, useLenis } from "../fx/SmoothScroll";

const stickers = [
  { label: "Social Media Specialist", emoji: "📱", cls: "sm:left-[4%] sm:top-[22%] -rotate-2 sm:-rotate-6 bg-white text-fg", },
  { label: "Content Creator", emoji: "🎬", cls: "sm:right-[6%] sm:top-[20%] rotate-2 sm:rotate-6 bg-fg text-white" },
  { label: "Ex-DPR RI", emoji: "🏛️", cls: "sm:left-[8%] sm:bottom-[24%] rotate-1 sm:rotate-3 bg-blush text-fg" },
  { label: "UNPAD '26", emoji: "🎓", cls: "sm:right-[10%] sm:bottom-[28%] -rotate-1 sm:-rotate-3 bg-pink text-white" },
  { label: "Certified Negotiator", emoji: "🤝", cls: "sm:left-[42%] sm:top-[16%] rotate-2 bg-white text-pink-deep hidden lg:flex" },
];

function Badge() {
  const text = "SCROLL FOR MORE ♥ SCROLL FOR MORE ♥ ";
  return (
    <div className="relative size-24 shrink-0 text-fg sm:size-28" aria-hidden>
      <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0">
        <defs>
          <path id="badge-circle" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" />
        </defs>
        <text fontSize="9.4" letterSpacing="1.6" fill="currentColor" fontFamily="var(--font-plex-mono)">
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-2xl text-pink">↓</span>
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const letters = gsap.utils.toArray<HTMLElement>(".h-letter");
      const sticks = gsap.utils.toArray<HTMLElement>(".h-sticker");
      // Resolved now, inside the scope: the intro below runs later, from an event.
      const fades = gsap.utils.toArray<HTMLElement>(".h-fade");

      // Draggable letters that spring back home.
      Draggable.create(letters, {
        type: "x,y",
        zIndexBoost: false,
        onPress() {
          gsap.to(this.target, { scale: 1.15, rotate: gsap.utils.random(-15, 15), color: "#ff4fa3", duration: 0.2 });
        },
        onRelease() {
          gsap.to(this.target, { x: 0, y: 0, scale: 1, rotate: 0, color: "inherit", duration: 1.2, ease: "elastic.out(1, 0.3)" });
        },
      });

      // Stickers can be thrown around the hero.
      Draggable.create(sticks, {
        type: "x,y",
        bounds: root.current,
        inertia: true,
        edgeResistance: 0.75,
        onPress() {
          gsap.to(this.target, { scale: 1.1, rotate: `+=${gsap.utils.random(-10, 10)}`, duration: 0.2 });
        },
        onRelease() {
          gsap.to(this.target, { scale: 1, duration: 0.5, ease: "back.out(3)" });
        },
      });

      if (reduced) return;

      // Rotating role word: an even rhythm, a soft slide, and the slot resizes to each word.
      // Chained swaps rather than a repeating timeline, which would jump at every loop.
      const words = gsap.utils.toArray<HTMLElement>(".h-role");
      const slot = root.current!.querySelector<HTMLElement>(".h-roles")!;
      const HOLD = 1.8;
      const SWAP = 0.55;
      gsap.set(words, { yPercent: 100, opacity: 0 });
      gsap.set(words[0], { yPercent: 0, opacity: 1 });
      let current = 0;
      let next: gsap.core.Tween | null = null;
      let stopped = false;
      const swap = () => {
        if (stopped) return;
        const n = (current + 1) % words.length;
        const ease = "power3.inOut";
        gsap.to(words[current], { yPercent: -100, opacity: 0, duration: SWAP, ease });
        gsap.fromTo(words[n], { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: SWAP, ease });
        gsap.to(slot, { width: words[n].offsetWidth, duration: SWAP, ease });
        current = n;
        next = gsap.delayedCall(HOLD + SWAP, swap);
      };
      const startRoles = () => {
        if (stopped) return;
        // Measure once the web font is in, so widths match what is drawn.
        gsap.set(slot, { width: words[0].offsetWidth });
        next = gsap.delayedCall(HOLD, swap);
      };

      gsap.set(letters, { yPercent: 120, rotate: () => gsap.utils.random(-25, 25), opacity: 0 });
      gsap.set(sticks, { scale: 0, opacity: 0 });
      gsap.set(fades, { opacity: 0, y: 24 });
      const cleanup = onLoaded(() => {
        gsap
          .timeline()
          .to(letters, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.1, ease: "elastic.out(1, 0.5)", stagger: 0.06 })
          .to(sticks, { scale: 1, opacity: 1, duration: 0.7, ease: "back.out(2.5)", stagger: 0.08 }, "-=0.7")
          .to(fades, { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 }, "-=0.8");
        // Start the role loop alongside the intro instead of after it.
        document.fonts.ready.then(startRoles);
      });

      gsap.to(".h-title", {
        yPercent: -30,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      return () => {
        stopped = true;
        next?.kill();
        gsap.killTweensOf([...words, slot]);
        cleanup();
      };
    },
    { scope: root },
  );

  // Squish a letter like jelly on hover.
  const jelly = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (prefersReducedMotion()) return;
    const el = e.currentTarget;
    if (gsap.isTweening(el)) return;
    gsap.fromTo(
      el,
      { scaleX: 1, scaleY: 1 },
      {
        keyframes: [
          { scaleX: 1.25, scaleY: 0.75, duration: 0.12 },
          { scaleX: 0.85, scaleY: 1.2, y: -20, duration: 0.15 },
          { scaleX: 1, scaleY: 1, y: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" },
        ],
      },
    );
  };

  const first = profile.firstName;

  return (
    <section
      ref={root}
      id="top"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,#ffe1ef,transparent_60%),radial-gradient(ellipse_at_bottom_right,#ffd1e6,transparent_55%)]"
    >
      <div aria-hidden className="dots absolute inset-0 opacity-60" />
      <BubbleField className="absolute inset-0" />


      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 pb-10 pt-28 sm:px-8">
        <p className="h-fade text-center font-mono text-[13px] uppercase tracking-[0.3em] text-fg-dim">Hi there, I&apos;m</p>

        <h1 className="h-title mt-2 text-center font-display font-semibold italic leading-[0.85] tracking-tight text-fg" aria-label={profile.name}>
          <span aria-hidden className="block whitespace-nowrap text-[23vw] sm:text-[20vw] lg:text-[17rem]" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
            {Array.from(first).map((c, i) => (
              <span
                key={i}
                data-grab
                data-cursor="Drag me"
                onPointerEnter={jelly}
                className="h-letter inline-block select-none will-change-transform"
              >
                {c}
              </span>
            ))}
            <span className="inline-block text-pink">.</span>
          </span>
        </h1>

        <div className="h-fade mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center font-display text-2xl sm:text-4xl">
          <span>Your favourite</span>
          <span className="h-roles relative inline-grid h-[1.25em] overflow-hidden text-left align-bottom">
            {profile.roles.map((r) => (
              <span key={r} className="h-role col-start-1 row-start-1 justify-self-start whitespace-nowrap pr-[0.15em] font-semibold italic text-pink will-change-transform">
                {r}
              </span>
            ))}
          </span>
        </div>
        <p className="h-fade mx-auto mt-5 max-w-xl text-center text-base text-fg-dim sm:text-lg">{profile.tagline}</p>

        <div className="h-fade mt-8 flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <a
              href="#work"
              onClick={(e) => {
                if (scrollToSection(lenis, "#work")) e.preventDefault();
              }}
              className="block rounded-full bg-pink px-7 py-4 font-mono text-[13px] font-medium uppercase tracking-widest text-white shadow-[0_14px_30px_-10px_rgba(255,79,163,.8)] transition-transform hover:scale-105"
            >
              See my feed ♥
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href="#contact"
              onClick={(e) => {
                if (scrollToSection(lenis, "#contact")) e.preventDefault();
              }}
              className="block rounded-full border-2 border-fg bg-white px-7 py-[14px] font-mono text-[13px] font-medium uppercase tracking-widest transition-colors hover:bg-fg hover:text-white"
            >
              Slide into my DMs
            </a>
          </Magnetic>
        </div>
      </div>

      {/* Phones: stickers line up under the buttons. From sm up the wrapper dissolves and they float. */}
      <div className="relative z-20 flex flex-wrap justify-center gap-x-2 gap-y-3 px-4 pb-6 sm:contents">
        {stickers.map((s) => (
          <div
            key={s.label}
            data-grab
            data-cursor="Throw me"
            className={`h-sticker relative z-20 flex select-none items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-medium uppercase tracking-wider shadow-[0_12px_30px_-12px_rgba(224,40,127,.6)] ring-2 ring-white sm:absolute sm:gap-2 sm:px-4 sm:py-2 sm:text-sm sm:tracking-widest ${s.cls}`}
          >
            <span className="text-base">{s.emoji}</span>
            {s.label}
          </div>
        ))}
      </div>

      <div className="h-fade relative z-10 mx-auto flex w-full max-w-[1440px] items-end justify-between px-4 pb-6 sm:px-8">
        <p className="max-w-[16ch] font-mono text-[13px] uppercase leading-relaxed tracking-widest text-fg-dim sm:text-sm">
          psst: drag the letters, throw the stickers
        </p>
        <Badge />
        <p className="hidden max-w-[16ch] text-right font-mono text-sm uppercase leading-relaxed tracking-widest text-fg-dim sm:block">
          {profile.location}
        </p>
      </div>
    </section>
  );
}
