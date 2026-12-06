"use client";

import HeroScene from "@/components/3d/HeroScene";
import { HeroContent, Section } from "@/components/ui/Section";
import { DynamicContainer } from "@/components/ui/DynamicContainer";
import { ServicesGrid } from "@/components/ui/ServicesGrid";
import { SelectedWork } from "@/components/ui/SelectedWork";
import { Pricing } from "@/components/ui/Pricing";
import { useScroll } from "framer-motion";
import { useRef } from "react";
import { TextReveal } from "@/components/ui/TextReveal";
import { Facets } from "@/components/ui/Facets";

export default function Home() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <main ref={containerRef} className="relative w-full text-white">
      <HeroScene />

      <Section className="z-20 !p-0">
        <HeroContent />
      </Section>

      {/* State 1: Model Right, Text Left */}
      <Section className="relative overflow-hidden">
        <Facets variant="left" accent="#00ff88" />

        <div data-scene="1" className="max-w-6xl mx-auto w-full grid md:grid-cols-2 gap-12 items-center relative z-20 p-8">
          <div className="md:col-span-1">
            <DynamicContainer glowColor="#00ff88">
              <div className="text-4xl md:text-7xl font-bold mb-6">
                <TextReveal mode="char" delay={0.2} stagger={0.05}>
                  Made to
                </TextReveal>
                <TextReveal mode="char" delay={0.4} stagger={0.05} className="text-zinc-500">
                  Be Heard
                </TextReveal>
              </div>
              <div className="text-xl text-zinc-300 leading-relaxed">
                <TextReveal mode="word" delay={0.6} stagger={0.02}>
                  Your record sets the tone of the whole site. The album art becomes a scene fans can move through, the colors come from the cover, and your music is one tap from every page.
                </TextReveal>
              </div>
            </DynamicContainer>
          </div>
          {/* Empty Space for Model */}
          <div className="hidden md:block"></div>
        </div>
      </Section>

      {/* State 2: Model Left, Text Right */}
      <Section className="relative overflow-hidden">
        <Facets variant="right" accent="#ff8c42" />

        <div data-scene="2" className="max-w-6xl mx-auto w-full grid md:grid-cols-2 gap-12 items-center relative z-20 p-8">
          {/* Empty Space for Model */}
          <div className="hidden md:block"></div>
          <div className="md:col-span-1 text-right">
            <DynamicContainer glowColor="#ff8c42">
              <div className="text-4xl md:text-7xl font-bold mb-6 flex flex-col items-end">
                <TextReveal mode="char" delay={0.2} stagger={0.05}>
                  Made for
                </TextReveal>
                <TextReveal mode="char" delay={0.4} stagger={0.05} className="text-zinc-500">
                  The Phone
                </TextReveal>
              </div>
              <div className="text-xl text-zinc-300 leading-relaxed flex justify-end">
                <TextReveal mode="word" delay={0.6} stagger={0.02} className="justify-end text-right">
                  Most fans find you through a bio link, on a phone, sometimes at the venue. Pages load fast on mobile data, tour dates read at a glance, and the ticket button is always under a thumb.
                </TextReveal>
              </div>
            </DynamicContainer>
          </div>
        </div>
      </Section>

      {/* data-scene marks where the 3D model reaches each pose (see HeroScene.tsx). */}
      <div data-scene="3" className="relative overflow-hidden">
        <Facets variant="band" accent="#3b82f6" tone="soft" />
        <Section className="relative z-20">
          <ServicesGrid />
        </Section>
      </div>

      <SelectedWork />

      <div className="relative overflow-hidden">
        <Facets variant="corner-left" accent="#e59500" tone="soft" />
        <Section className="relative z-20 !min-h-0">
          <Pricing />
        </Section>
      </div>

      <div className="h-screen"></div> {/* Extra space at bottom */}
    </main>
  );
}
