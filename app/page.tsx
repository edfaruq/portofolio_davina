import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Education } from "@/components/sections/Education";
import { Hero } from "@/components/sections/Hero";
import { PhoneFeed } from "@/components/sections/PhoneFeed";
import { SkillPit } from "@/components/sections/SkillPit";
import { StoryHighlights } from "@/components/sections/StoryHighlights";
import { Studio } from "@/components/sections/Studio";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <PhoneFeed />
      <StoryHighlights />
      <SkillPit />
      <Studio />
      <Education />
      <Contact />
    </>
  );
}
