"use client";

import { useRef, useState } from "react";
import { profile } from "@/content/profile";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";
import { confetti } from "../fx/Confetti";
import { Magnetic } from "../fx/Magnetic";
import { Container, Eyebrow } from "../ui";

function Icon({ name }: { name: "ig" | "tt" | "mail" }) {
  const common = { viewBox: "0 0 24 24", className: "size-5", fill: "none", stroke: "currentColor", strokeWidth: 2, "aria-hidden": true } as const;
  if (name === "ig")
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
    );
  if (name === "tt")
    return (
      <svg {...common}>
        <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.4 4.3 5 4.5" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set(".env-flap", { rotateX: 180 });
        gsap.set(".env-letter", { yPercent: -72 });
        return;
      }
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top 75%", end: "top 5%", scrub: 0.8 } })
        .to(".env-flap", { rotateX: 180, ease: "power2.inOut" })
        .set(".env-flap", { zIndex: 0 })
        .to(".env-letter", { yPercent: -72, ease: "back.out(1.4)" });
    },
    { scope: root },
  );

  const copy = async (e: React.MouseEvent) => {
    confetti(e.clientX, e.clientY);
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const links = [
    { name: "ig" as const, label: "Instagram", handle: profile.socials.instagram.handle, href: profile.socials.instagram.url },
    { name: "tt" as const, label: "TikTok", handle: profile.socials.tiktok.handle, href: profile.socials.tiktok.url },
    { name: "mail" as const, label: "Email", handle: "Say hello", href: `mailto:${profile.email}` },
  ];

  return (
    <section id="contact" ref={root} className="relative overflow-hidden pb-28 pt-24 sm:pb-36">
      <Container className="text-center">
        <Eyebrow className="justify-center">Contact</Eyebrow>
        <h2 className="mt-3 font-display text-5xl font-semibold italic leading-[0.95] sm:text-7xl">
          Slide into <span className="not-italic text-pink">my DMs</span> 💌
        </h2>
        <p className="mx-auto mt-4 max-w-md text-fg-dim">
          Content collabs, social media projects or roles: I&apos;d love to hear from you.
        </p>

        {/* Envelope */}
        <div className="env relative mx-auto mt-48 aspect-[3/2] w-full max-w-[440px] sm:mt-52 [perspective:1200px]">
          <div className="absolute inset-0 rounded-3xl bg-blush shadow-[0_40px_70px_-35px_rgba(224,40,127,.8)]" />
          <div className="env-letter absolute inset-x-6 bottom-6 top-6 z-10 flex flex-col items-center justify-start gap-3 rounded-2xl pt-8 bg-white p-5 shadow-lg ring-1 ring-line">
            <p className="font-mono text-[13px] uppercase tracking-[0.25em] text-fg-dim">Dear you,</p>
            <Magnetic strength={0.2}>
              <button
                type="button"
                onClick={copy}
                data-cursor={copied ? "Copied!" : "Copy"}
                className="break-all font-display text-xl font-semibold italic text-pink-deep underline decoration-blush decoration-4 underline-offset-4 sm:whitespace-nowrap sm:break-normal sm:text-2xl"
              >
                {profile.email}
              </button>
            </Magnetic>
            <p className="h-4 font-mono text-[13px] uppercase tracking-widest text-fg-dim" aria-live="polite">
              {copied ? "✓ Copied! Talk soon ♥" : "tap to copy"}
            </p>
          </div>
          {/* Front pocket */}
          <svg aria-hidden viewBox="0 0 300 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-20 size-full">
            <path d="M0 200 L0 60 L150 140 L300 60 L300 200 Z" fill="#ff7ab8" />
            <path d="M0 200 L130 110 M300 200 L170 110" stroke="#ffffff" strokeOpacity=".35" strokeWidth="2" />
          </svg>
          {/* Flap */}
          <div className="env-flap pointer-events-none absolute inset-x-0 top-0 z-30 h-[58%] origin-top [transform-style:preserve-3d]">
            <svg aria-hidden viewBox="0 0 300 116" preserveAspectRatio="none" className="size-full">
              <path d="M0 0 L300 0 L150 116 Z" fill="#ff4fa3" />
            </svg>
            <span className="absolute left-1/2 top-[62%] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-2xl text-pink shadow-md">
              ♥
            </span>
          </div>
        </div>

        <ul className="mt-12 flex flex-wrap justify-center gap-4">
          {links.map((l) => (
            <li key={l.label}>
              <Magnetic>
                <a
                  href={l.href}
                  target={l.name === "mail" ? undefined : "_blank"}
                  rel="noreferrer"
                  className="group flex items-center gap-3 rounded-full border-2 border-fg bg-white px-5 py-3 transition-colors hover:border-pink hover:bg-pink hover:text-white"
                >
                  <Icon name={l.name} />
                  <span className="text-left leading-tight">
                    <span className="block text-sm font-bold">{l.label}</span>
                    <span className="block font-mono text-[13px] uppercase tracking-widest opacity-70">{l.handle}</span>
                  </span>
                </a>
              </Magnetic>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
