import { profile } from "@/content/profile";
import { LikeRush } from "./fx/LikeRush";
import { Marquee } from "./fx/Marquee";
import { Container } from "./ui";

export function Footer() {
  return (
    <footer className="dots relative overflow-hidden bg-pink text-white">
      <Marquee speed={80} className="border-b border-white/30 py-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <span key={i} className="flex items-center gap-8 pr-8 font-display text-[13vw] font-semibold italic leading-none sm:text-[8vw]">
            Let&apos;s make it viral
            <svg viewBox="0 0 32 32" aria-hidden className="spin-slow inline-block size-[0.7em] shrink-0 fill-current">
              <path d="M16 2l3.4 9.3L29 12l-7.6 6.1L24 28l-8-5.6L8 28l2.6-9.9L3 12l9.6-.7z" />
            </svg>
          </span>
        ))}
      </Marquee>

      <Container className="grid gap-10 py-16 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div>
          <p className="font-mono text-[13px] uppercase tracking-[0.2em]">Bonus level</p>
          <h2 className="mt-3 font-display text-5xl font-semibold italic leading-[1] sm:text-6xl">
            Scrolled all the way down? <span className="not-italic">Have a game.</span>
          </h2>
          <p className="mt-4 max-w-md text-lg text-white/90">
            Being a social media specialist is basically chasing likes. Here&apos;s how it feels.
          </p>
        </div>
        <LikeRush />
      </Container>

      <Container className="flex flex-wrap justify-between gap-3 border-t border-white/30 py-5 font-mono text-sm uppercase tracking-widest">
        <span>© 2026 {profile.name}</span>
        <span>Psst, tap the logo five times</span>
      </Container>
    </footer>
  );
}
