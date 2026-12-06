"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";

/** Split into words, flagging every word inside a *multi word phrase*. */
function markWords(text: string) {
  const out: { w: string; hl: boolean }[] = [];
  let open = false;
  for (const w of text.split(" ")) {
    const starts = w.startsWith("*");
    out.push({ w, hl: open || starts });
    if (starts) open = true;
    if (w.replace(/[.,!?]+$/, "").endsWith("*")) open = false;
  }
  return out;
}

/**
 * Paragraph whose words light up one by one as you scroll through it.
 * Words wrapped in *asterisks* get the accent colour.
 */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const words = ref.current?.querySelectorAll(".sw");
      if (!words) return;
      gsap.fromTo(
        words,
        { opacity: 0.12 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: ref.current, start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
    },
    { scope: ref },
  );

  return (
    <p ref={ref} className={className}>
      {markWords(text).map(({ w, hl }, i) => {
        const clean = w.replace(/\*/g, "");
        return (
          <span key={i} className={`sw ${hl ? "text-pink italic" : ""}`}>
            {clean}{" "}
          </span>
        );
      })}
    </p>
  );
}
