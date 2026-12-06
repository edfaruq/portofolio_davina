"use client";

import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin, useGSAP);
}

export { Draggable, gsap, ScrollTrigger, useGSAP };

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isFinePointer() {
  return typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
}

/** Run `fn` once the preloader has finished (or right away if it already has). Returns a cleanup. */
export function onLoaded(fn: () => void) {
  const w = window as unknown as { __loaded?: boolean };
  if (w.__loaded) {
    fn();
    return () => {};
  }
  window.addEventListener("app:loaded", fn, { once: true });
  return () => window.removeEventListener("app:loaded", fn);
}
