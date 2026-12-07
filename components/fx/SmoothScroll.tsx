"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/motion";

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const l = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Hold scrolling until the preloader announces it is done.
    const w = window as unknown as { __loaded?: boolean };
    const start = () => l.start();
    if (!w.__loaded) {
      l.stop();
      window.addEventListener("app:loaded", start, { once: true });
    }
    const id = requestAnimationFrame(() => setLenis(l));
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("app:loaded", start);
      gsap.ticker.remove(tick);
      l.destroy();
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

/** Jump to top and refresh triggers on every route change. Render inside <Suspense>. */
export function RouteScrollReset() {
  const pathname = usePathname();
  const lenis = useLenis();
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    const id = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => clearTimeout(id);
  }, [pathname, lenis]);
  return null;
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Height of the floating header plus breathing room. */
const HEADER_SPACE = 110;

/**
 * Smooth-scroll to a section from a nav link. If the section marks its real start with
 * `data-nav-anchor` (e.g. below a decorative marquee), land on that instead, clear of the header.
 */
export function scrollToSection(lenis: Lenis | null, href: string) {
  const section = document.querySelector<HTMLElement>(href);
  if (!section) return false;
  const anchor = section.querySelector<HTMLElement>("[data-nav-anchor]");
  const target = anchor ?? section;
  const offset = anchor ? -HEADER_SPACE : 0;
  if (lenis) {
    // Longer trips get more time, so jumping from the footer to the top doesn't feel rushed.
    const distance = Math.abs(target.getBoundingClientRect().top + offset);
    const duration = Math.min(2.6, Math.max(1, 0.8 + distance / 5000));
    lenis.scrollTo(target, { offset, duration, easing: easeInOutCubic });
  } else {
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
  }
  return true;
}
