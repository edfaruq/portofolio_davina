"use client";

import { useRef, useState } from "react";
import { experience, type Job } from "@/content/profile";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";
import { Container, Eyebrow } from "../ui";

function Heart({ filled, className = "" }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <path
        d="M16 28s-11-6.8-11-14.5A6.2 6.2 0 0 1 16 9.3a6.2 6.2 0 0 1 11 4.2C27 21.2 16 28 16 28z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** One IG-style post for a job. Double-tap the picture (or tap the heart) to like. */
function Post({ job, index }: { job: Job; index: number }) {
  const [liked, setLiked] = useState(false);
  const base = 120 + index * 37;
  const pop = useRef<HTMLDivElement>(null);
  const heartBtn = useRef<HTMLButtonElement>(null);

  const like = (force?: boolean) => {
    const next = force ? true : !liked;
    setLiked(next);
    if (prefersReducedMotion()) return;
    if (next) {
      gsap.fromTo(heartBtn.current, { scale: 0.6 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.3)" });
    }
    if (force && pop.current) {
      gsap.fromTo(
        pop.current,
        { scale: 0, opacity: 1, rotate: -15 },
        {
          keyframes: [
            { scale: 1.2, rotate: 5, duration: 0.25, ease: "back.out(3)" },
            { scale: 1, duration: 0.15 },
            { scale: 1.4, opacity: 0, y: -40, duration: 0.4, delay: 0.3, ease: "power2.in" },
          ],
        },
      );
    }
  };

  return (
    <article className="flex h-full w-full shrink-0 flex-col bg-white text-fg">
      <header className="flex items-center gap-3 px-4 py-3">
        <span className="story-ring grid size-9 shrink-0 place-items-center rounded-full p-[2px]">
          <span className="grid size-full place-items-center rounded-full bg-white text-base">{job.emoji}</span>
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[15px] font-bold">{job.short}</p>
          <p className="truncate text-sm text-fg-dim">{job.place}</p>
        </div>
        <span className="text-lg leading-none text-fg-dim">···</span>
      </header>

      <div
        className="relative grid aspect-[16/10] w-full shrink-0 select-none place-items-center overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${job.tint}, #fff0f7)` }}
        onDoubleClick={() => like(true)}
        data-cursor="Double-tap"
        data-no-ripple
      >
        <div aria-hidden className="dots absolute inset-0 opacity-50" />
        <div className="relative text-center">
          <div className="text-5xl">{job.emoji}</div>
          <p className="mt-2 font-display text-2xl font-semibold italic text-fg">{job.company}</p>
          <p className="mt-1 inline-block rounded-full bg-white/80 px-3 py-1 font-mono text-[13px] uppercase tracking-widest">
            {job.period}
          </p>
        </div>
        <div ref={pop} aria-hidden className="pointer-events-none absolute text-white opacity-0 drop-shadow-[0_8px_20px_rgba(224,40,127,.6)]">
          <Heart filled className="size-24" />
        </div>
      </div>

      <div className="flex items-center gap-4 px-4 pt-3">
        <button
          ref={heartBtn}
          type="button"
          onClick={() => like()}
          aria-pressed={liked}
          aria-label={liked ? "Unlike" : "Like"}
          className={liked ? "text-pink" : "text-fg"}
        >
          <Heart filled={liked} className="size-6" />
        </button>
        <svg viewBox="0 0 24 24" aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M20 11.5a8.5 8.5 0 0 1-12.3 7.6L3 20l1-4.4A8.5 8.5 0 1 1 20 11.5z" strokeLinejoin="round" />
        </svg>
        <svg viewBox="0 0 24 24" aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" strokeLinejoin="round" />
        </svg>
        <span className="ml-auto truncate pl-2 font-mono text-[13px] uppercase tracking-wider text-fg-dim">{job.type.split(" · ")[0]}</span>
      </div>
      <p className="px-4 pt-2 text-[15px] font-bold tabular-nums">{(base + (liked ? 1 : 0)).toLocaleString("en-US")} likes</p>
      <div className="min-h-0 flex-1 overflow-hidden px-4 pb-4 pt-1 text-[14px] leading-snug">
        <p>
          <span className="font-bold">{job.short}</span> <span className="font-semibold text-pink-deep">{job.role}</span>
        </p>
        <ul className="mt-1.5 space-y-1 text-fg/85">
          {job.points.map((p) => (
            <li key={p} className="flex gap-1.5">
              <span className="text-pink">♥</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-pink-deep">{job.tags.map((t) => `#${t.replace(/\s+/g, "")}`).join(" ")}</p>
      </div>
    </article>
  );
}

function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto h-[min(680px,82svh)] w-[min(340px,86vw)] rounded-[3rem] bg-fg p-3 shadow-[0_50px_80px_-30px_rgba(224,40,127,.6)]">
      <div className="absolute left-1/2 top-5 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-fg" />
      <div className="relative h-full overflow-hidden rounded-[2.3rem] bg-white pt-9">{children}</div>
    </div>
  );
}

export function PhoneFeed() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const n = experience.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.to(track.current, {
          xPercent: -100 * (n - 1),
          ease: "none",
          scrollTrigger: {
            trigger: ".feed-pin",
            start: "top top",
            end: () => `+=${window.innerHeight * (n - 0.5)}`,
            pin: true,
            scrub: 0.6,
            snap: { snapTo: 1 / (n - 1), duration: 0.4, ease: "power2.inOut" },
            onUpdate: (self) => setActive(Math.round(self.progress * (n - 1))),
          },
        });
        gsap.from(".feed-sticker", {
          scale: 0,
          rotate: -30,
          stagger: 0.1,
          ease: "back.out(2)",
          scrollTrigger: { trigger: ".feed-pin", start: "top 70%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const job = experience[active];

  return (
    <section id="work" ref={root} className="relative bg-bg-2">
      {/* Desktop: pinned phone that swipes through posts. */}
      <div className="feed-pin hidden h-[100svh] items-center md:flex md:motion-reduce:hidden">
        <Container className="grid items-center gap-10 md:grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <Eyebrow>Work experience · the feed</Eyebrow>
            <p className="mt-6 font-mono text-sm text-fg-dim">
              <span className="text-pink">{String(active + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
            </p>
            <h2 key={job.company} className="mt-2 font-display text-5xl font-semibold italic leading-[1] lg:text-6xl">
              {job.role}
            </h2>
            <p className="mt-3 text-lg text-fg-dim">
              {job.company} · {job.period}
            </p>
            <div className="mt-8 flex gap-2" aria-hidden>
              {experience.map((e, i) => (
                <span key={e.company} className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-10 bg-pink" : "w-3 bg-blush"}`} />
              ))}
            </div>
            {/* Tablet: no room for a third column, so the hint sits here. */}
            <p className="mt-6 font-mono text-[13px] uppercase leading-relaxed tracking-widest text-fg-dim lg:hidden">
              Keep scrolling to swipe · double-tap a photo to like it ♥
            </p>
          </div>

          <div className="relative">
            <Phone>
              <div ref={track} className="flex h-full">
                {experience.map((e, i) => (
                  <Post key={e.company} job={e} index={i} />
                ))}
              </div>
            </Phone>
            <span className="feed-sticker floaty absolute -left-14 top-16 rounded-2xl bg-white px-3 py-2 text-sm font-semibold shadow-lg [--r:-8deg]">
              ❤️ +{(active + 1) * 128}
            </span>
            <span className="feed-sticker floaty absolute -right-12 bottom-28 rounded-2xl bg-pink px-3 py-2 text-sm font-semibold text-white shadow-lg [--r:6deg] [animation-delay:-2s]">
              ✨ New post
            </span>
          </div>

          <p className="hidden max-w-[24ch] justify-self-end lg:block text-right font-mono text-[13px] uppercase leading-relaxed tracking-widest text-fg-dim">
            Keep scrolling to swipe ·<br />
            double-tap a photo to like it ♥
          </p>
        </Container>
      </div>

      {/* Mobile and reduced motion: a simple feed. */}
      <div className="py-24 md:hidden md:motion-reduce:block">
        <Container>
          <Eyebrow>Work experience · the feed</Eyebrow>
          <h2 className="mt-4 font-display text-5xl font-semibold italic leading-[1]">Scroll my feed</h2>
          <p className="mt-3 text-fg-dim">Double-tap a photo to like it ♥</p>
        </Container>
        <div className="mt-10 space-y-10 px-4">
          {experience.map((e, i) => (
            <div key={e.company} className="mx-auto max-w-sm overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-30px_rgba(224,40,127,.55)] ring-1 ring-line">
              <Post job={e} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
