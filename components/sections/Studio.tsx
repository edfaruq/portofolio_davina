"use client";

import Image from "next/image";
import { useRef } from "react";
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
    <div className="shrink-0 snap-center [perspective:900px]">
      <div
        ref={ref}
        tabIndex={0}
        onPointerMove={tilt}
        onPointerLeave={reset}
        data-cursor="Play"
        className="group relative aspect-[9/16] w-[62vw] max-w-[260px] overflow-hidden rounded-[1.75rem] shadow-[0_30px_50px_-25px_rgba(224,40,127,.7)] ring-4 ring-white will-change-transform"
      >
        <Image src={item.src} alt={item.caption} fill unoptimized sizes="260px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-fg/70 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 font-mono text-[13px] uppercase tracking-widest text-pink-deep">
          {item.tag}
        </span>
        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 text-white">
          <span className="text-center text-[13px] font-semibold">♥<br />{(i + 2) * 1.3}k</span>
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

      <Reveal className="mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-8 pt-4 [scrollbar-width:none] sm:px-8 lg:justify-center" y={80}>
        {studio.map((s, i) => (
          <Reel key={s.src} item={s} i={i} />
        ))}
      </Reveal>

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
