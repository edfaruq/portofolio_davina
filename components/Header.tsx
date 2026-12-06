"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/motion";
import { heartRain } from "./fx/Confetti";
import { Magnetic } from "./fx/Magnetic";
import { scrollToSection, useLenis } from "./fx/SmoothScroll";
import { Roll } from "./ui";

const nav = [
  { href: "#about", label: "About" },
  { href: "#work", label: "Work" },
  { href: "#skills", label: "Skills" },
  { href: "#studio", label: "Studio" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [taps, setTaps] = useState(0);
  const menu = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      tl.current = gsap
        .timeline({ paused: true })
        .set(menu.current, { display: "flex" })
        .fromTo(menu.current, { clipPath: "circle(0% at 92% 5%)" }, { clipPath: "circle(150% at 92% 5%)", duration: 0.9, ease: "expo.inOut" })
        .fromTo(".m-link", { yPercent: 120, rotate: 6 }, { yPercent: 0, rotate: 0, stagger: 0.06, duration: 0.8, ease: "back.out(1.6)" }, "-=0.45");
    },
    { scope: menu },
  );

  useEffect(() => {
    if (!tl.current) return;
    if (open) tl.current.timeScale(1).play();
    else tl.current.timeScale(1.6).reverse();
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false);
    if (scrollToSection(lenis, href)) e.preventDefault();
  };

  // Easter egg: tap the logo five times.
  const logo = (e: React.MouseEvent<HTMLAnchorElement>) => {
    go(e, "#top");
    const n = taps + 1;
    setTaps(n >= 5 ? 0 : n);
    if (n >= 5) heartRain();
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[80] px-3 pt-3 sm:px-6 sm:pt-5">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between rounded-full border border-white/70 bg-white/85 pl-5 pr-2 shadow-[0_10px_40px_-15px_rgba(224,40,127,.35)] backdrop-blur-md">
          <Magnetic>
            <a href="#top" onClick={logo} className="group flex items-center gap-2 font-display text-xl font-semibold italic" data-cursor={taps ? `${5 - taps} more…` : "Tap me 5×"}>
              <span className="inline-block text-pink transition-transform duration-500 group-hover:scale-125 group-hover:rotate-[20deg]">♥</span>
              <Roll>davina</Roll>
            </a>
          </Magnetic>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1 font-mono text-sm uppercase tracking-[0.16em]">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} onClick={(e) => go(e, n.href)} className="group block rounded-full px-4 py-2 transition-colors hover:bg-bg-2">
                    <Roll>{n.label}</Roll>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full bg-bg-2 px-3 py-2 font-mono text-[13px] uppercase tracking-widest text-pink-deep sm:flex">
              <span className="relative flex size-2">
                <span className="ping-soft absolute inline-flex size-full rounded-full bg-pink" />
                <span className="relative inline-flex size-2 rounded-full bg-pink" />
              </span>
              Open to collabs
            </span>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="menu"
              className="flex h-10 items-center gap-2 rounded-full bg-fg px-4 font-mono text-sm uppercase tracking-[0.16em] text-white md:hidden"
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      <div ref={menu} id="menu" className="dots fixed inset-0 z-[79] hidden flex-col justify-between bg-pink px-5 pb-8 pt-28 text-white">
        <nav aria-label="Mobile">
          <ul>
            {nav.map((n, i) => (
              <li key={n.href} className="overflow-hidden">
                <a
                  href={n.href}
                  onClick={(e) => go(e, n.href)}
                  className="m-link flex items-baseline gap-3 font-display text-[15vw] font-semibold italic leading-[1.05]"
                >
                  <span className="font-mono text-[13px] not-italic">0{i + 1}</span>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="font-mono text-[13px] uppercase tracking-widest">Made with ♥ in pink</p>
      </div>
    </>
  );
}
