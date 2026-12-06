"use client";

import { useState } from "react";
import { certifications, education } from "@/content/profile";
import { CountUp } from "../fx/CountUp";
import { Reveal } from "../fx/Reveal";
import { Container, Eyebrow } from "../ui";

function CertBadge({ c }: { c: (typeof certifications)[number] }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      aria-label={`${c.title}, ${c.issuer}, ${c.date}. Flip card`}
      data-cursor="Flip"
      data-flipped={flipped}
      className="flip mx-auto block aspect-square w-full max-w-[320px]"
    >
      <span className="flip-inner relative block size-full">
        <span className="flip-face absolute inset-0 grid place-items-center rounded-full bg-pink p-6 text-white shadow-[0_30px_60px_-25px_rgba(224,40,127,.8)]">
          <span aria-hidden className="absolute inset-3 rounded-full border-2 border-dashed border-white/60" />
          <span className="text-center">
            <span className="block text-6xl">🤝</span>
            <span className="mt-3 block font-display text-2xl font-semibold italic leading-tight">Certified<br />Negotiator</span>
            <span className="mt-2 block font-mono text-[13px] uppercase tracking-[0.25em] opacity-85">tap to flip</span>
          </span>
        </span>
        <span className="flip-face flip-back absolute inset-0 grid place-items-center rounded-full bg-fg p-10 text-center text-white">
          <span>
            <span className="block font-mono text-[13px] uppercase tracking-[0.25em] text-blush">{c.date}</span>
            <span className="mt-3 block font-display text-xl font-semibold leading-tight">{c.title}</span>
            <span className="mt-2 block text-sm opacity-80">{c.issuer}</span>
          </span>
        </span>
      </span>
    </button>
  );
}

export function Education() {
  return (
    <section id="education" className="relative py-28 sm:py-36">
      <Container className="grid items-center gap-16 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <Eyebrow>Education</Eyebrow>
          <div className="relative mt-6 overflow-hidden rounded-[2.5rem] bg-white p-8 shadow-[0_30px_60px_-30px_rgba(224,40,127,.55)] ring-1 ring-line sm:p-12">
            <span aria-hidden className="floaty absolute -right-4 -top-4 text-8xl opacity-90 [--r:12deg]">🎓</span>
            <p className="font-mono text-[13px] uppercase tracking-[0.2em] text-fg-dim">{education.period}</p>
            <h2 className="mt-3 max-w-md font-display text-4xl font-semibold italic leading-tight sm:text-5xl">{education.school}</h2>
            <p className="mt-2 text-lg text-fg-dim">{education.degree}</p>
            <div className="mt-10 flex items-end gap-4">
              <span className="font-display text-8xl font-semibold leading-none text-pink sm:text-9xl">
                <CountUp value={education.gpa} />
              </span>
              <span className="pb-3 font-mono text-[13px] uppercase tracking-widest text-fg-dim">GPA<br />out of 4.00</span>
            </div>
            <div className="mt-6 h-3 overflow-hidden rounded-full bg-bg-2">
              <div className="h-full rounded-full bg-gradient-to-r from-blush to-pink" style={{ width: `${(Number(education.gpa) / 4) * 100}%` }} />
            </div>
          </div>
        </Reveal>
        <Reveal>
          <Eyebrow className="justify-center">Certification</Eyebrow>
          <div className="mt-6">
            {certifications.map((c) => (
              <CertBadge key={c.title} c={c} />
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
