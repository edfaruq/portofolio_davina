"use client";

import Image from "next/image";
import { useState } from "react";
import { experience, highlights, profile, skills } from "@/content/profile";
import { confetti } from "../fx/Confetti";
import { CountUp } from "../fx/CountUp";
import { Reveal } from "../fx/Reveal";
import { ScrollWords } from "../fx/ScrollWords";
import { scrollToSection, useLenis } from "../fx/SmoothScroll";
import { Container, Eyebrow } from "../ui";

function ProfileCard() {
  const [following, setFollowing] = useState(false);
  const lenis = useLenis();
  const roles = highlights.reduce((n, h) => n + h.stories.length, 0);
  const stats = [
    { v: String(experience.length), l: "Roles" },
    { v: String(roles), l: "Org gigs" },
    { v: String(skills.length), l: "Skills" },
  ];
  return (
    <div className="relative mx-auto w-full max-w-sm rounded-[2rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgba(224,40,127,.55)] ring-1 ring-line">
      <div className="flex items-center gap-5">
        <div className="story-ring grid size-24 shrink-0 place-items-center rounded-full p-[3px]">
          <div className="grid size-full place-items-center rounded-full bg-white p-[3px]">
            <Image
              src="/images/avatar.jpg"
              alt={`${profile.name} profile photo`}
              width={192}
              height={192}
              className="size-full rounded-full object-cover object-top"
            />
          </div>
        </div>
        <dl className="grid flex-1 grid-cols-3 text-center">
          {stats.map((s) => (
            <div key={s.l}>
              <dd className="font-display text-2xl font-semibold">
                <CountUp value={s.v} />
              </dd>
              <dt className="font-mono text-[13px] uppercase tracking-wider text-fg-dim">{s.l}</dt>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-4 font-semibold">{profile.name}</p>
      <p className="text-sm text-fg-dim">{profile.role} · Political Science grad</p>
      <p className="mt-2 text-sm">
        🎬 Content by day · 🏛️ policy nerd at heart
        <br />📍 {profile.location}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={(e) => {
            if (!following) confetti(e.clientX, e.clientY);
            setFollowing((f) => !f);
          }}
          className={`rounded-xl py-2.5 text-sm font-semibold transition-all active:scale-95 ${
            following ? "bg-bg-2 text-fg" : "bg-pink text-white hover:bg-pink-deep"
          }`}
        >
          {following ? "Following ✓" : "Follow"}
        </button>
        <a
          href="#contact"
          onClick={(e) => {
            if (scrollToSection(lenis, "#contact")) e.preventDefault();
          }}
          className="rounded-xl bg-bg-2 py-2.5 text-center text-sm font-semibold transition-colors hover:bg-blush">
          Message
        </a>
      </div>
    </div>
  );
}

export function About() {
  return (
    <section id="about" className="relative py-28 sm:py-40">
      <Container className="grid items-center gap-16 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <Eyebrow>About me</Eyebrow>
          <ScrollWords
            text={profile.intro}
            className="mt-6 font-display text-3xl leading-[1.2] sm:text-4xl lg:text-5xl"
          />
        </div>
        <Reveal>
          <ProfileCard />
          <p className="mt-4 text-center font-mono text-[13px] uppercase tracking-[0.2em] text-fg-dim">go on, hit follow</p>
        </Reveal>
      </Container>
    </section>
  );
}
