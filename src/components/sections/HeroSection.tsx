'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowDown, Sparkles } from 'lucide-react';
import { useLuminaStore } from '@/store/useLuminaStore';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 1: Pinned Hero Lid Choreography.
 * Scrubs heroLidProgress from 0 (closed edge-on profile) to 1 (open 106-deg Liquid Retina display).
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const setHeroLidProgress = useLuminaStore((s) => s.setHeroLidProgress);
  const setActiveChapter = useLuminaStore((s) => s.setActiveChapter);

  useGSAP(
    () => {
      const el = sectionRef.current;
      if (!el) return;

      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onEnter: () => setActiveChapter('hero'),
        onEnterBack: () => setActiveChapter('hero'),
        onUpdate: (self) => {
          const lidPhase = Math.min(1, self.progress * 1.45);
          setHeroLidProgress(lidPhase);
        },
      });

      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { y: 0, opacity: 1 },
          {
            y: -48,
            opacity: 0.2,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top top',
              end: '65% top',
              scrub: true,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative z-20 min-h-[175vh] px-6 pt-28 sm:px-12"
    >
      <div className="sticky top-24 mx-auto flex max-w-6xl flex-col items-center text-center">
        <div ref={headlineRef} className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#111317]/10 bg-white/80 px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#5a606c] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#0071e3]" />
            <span>Zero-Video Real-Time WebGPU Showcase</span>
          </div>

          <h1 className="text-5xl font-semibold tracking-[-0.04em] text-[#111317] sm:text-7xl md:text-8xl">
            LuminaBook Air
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base font-normal leading-relaxed text-[#5a606c] sm:text-xl">
            M4 neural silicon inside an 11.3 mm unibody. Every reflection, shader, and particle
            rendered live in your browser.
          </p>
        </div>

        <div className="mt-[46vh] flex flex-col items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#5a606c]">
            Scroll to open lid
          </span>
          <a
            href="#display"
            aria-label="Scroll to Display Reveal"
            className="studio-glass flex h-10 w-10 items-center justify-center rounded-full text-[#111317] transition hover:scale-105"
          >
            <ArrowDown className="h-4 w-4 animate-bounce" />
          </a>
        </div>
      </div>
    </section>
  );
}
