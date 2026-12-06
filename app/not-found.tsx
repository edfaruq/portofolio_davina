import Link from "next/link";
import { Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="flex min-h-[80vh] flex-col items-center justify-center pb-20 pt-36 text-center">
      <p className="font-mono text-[13px] uppercase tracking-[0.2em] text-pink-deep">Error 404 · Post not found</p>
      <h1 className="mt-4 font-display text-[28vw] font-semibold italic leading-[0.8] text-pink sm:text-[20vw]">404</h1>
      <p className="mt-6 max-w-md text-lg text-fg-dim">Oops, this post was deleted (or never existed). Let&apos;s get you back to the feed.</p>
      <Link href="/" className="mt-8 inline-flex h-14 w-fit items-center rounded-full bg-pink px-7 font-mono text-sm uppercase tracking-widest text-white hover:bg-pink-deep">
        ← Back to the feed
      </Link>
    </Container>
  );
}
