'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { HORIZONTAL_SPEC_CARDS } from '@/constants/productData';
import { useLuminaStore } from '@/store/useLuminaStore';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 3: Vertical-to-Horizontal Pinned Spec Gallery.
 * Translates engineering cards horizontally while the 3D laptop turns to show its 11.3 mm edge and ports.
 */
export function HorizontalStripSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setActiveChapter = useLuminaStore((s) => s.setActiveChapter);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 96);

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(900, getScrollAmount())}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (self.isActive) setActiveChapter('strip');
          },
        },
      });

      window.requestAnimationFrame(() => ScrollTrigger.refresh());
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="strip"
      ref={sectionRef}
      className="relative z-20 flex min-h-screen flex-col justify-center overflow-hidden py-20"
    >
      <div className="mx-auto mb-10 w-full max-w-6xl px-6 sm:px-12">
        <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#0071e3]">
          Chapter 03 · Horizontal Precision Strip
        </span>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111317] sm:text-5xl">
          Sculpted to 11.3 mm. Built for speed.
        </h2>
      </div>

      <div
        ref={trackRef}
        className="flex w-max items-stretch gap-6 px-6 sm:gap-8 sm:px-12"
      >
        {HORIZONTAL_SPEC_CARDS.map((card) => (
          <article
            key={card.label}
            className="studio-glass group flex w-[82vw] max-w-[440px] shrink-0 flex-col justify-between overflow-hidden rounded-[26px] p-6 sm:p-7"
          >
            <div>
              <div className="relative mb-6 h-48 w-full overflow-hidden rounded-2xl bg-[#f1f3f6]">
                <Image
                  src={card.photoUrl}
                  alt={card.photoAlt}
                  fill
                  sizes="440px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="font-mono text-4xl font-semibold tracking-tight text-[#111317]">
                {card.metric}
              </div>
              <h3 className="mt-1.5 text-lg font-semibold text-[#111317]">{card.label}</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#5a606c]">{card.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
