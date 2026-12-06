'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CURATED_PHOTOS } from '@/constants/productData';
import { useLuminaStore } from '@/store/useLuminaStore';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 2: Kinetic Typography & SVG/Clip-Path Mask Reveal.
 * Combines a live animated 2D Canvas gamut spectrum with curated studio photography (zero video).
 */
export function DisplayMaskSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);
  const setActiveChapter = useLuminaStore((s) => s.setActiveChapter);

  // Live 2D Canvas animated wide-gamut P3 wave pattern
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const renderWave = (now: number) => {
      raf = window.requestAnimationFrame(renderWave);
      if (document.hidden) return;
      const t = now * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const bands = [
        { color: 'rgba(0, 113, 227, 0.24)', amp: 34, freq: 0.0045, speed: 1.1, yOff: 0.45 },
        { color: 'rgba(56, 189, 248, 0.22)', amp: 28, freq: 0.006, speed: 1.4, yOff: 0.54 },
        { color: 'rgba(99, 102, 241, 0.16)', amp: 40, freq: 0.0038, speed: 0.85, yOff: 0.62 },
      ];

      bands.forEach((b) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 18) {
          const y =
            h * b.yOff +
            Math.sin(x * b.freq + t * b.speed) * b.amp +
            Math.cos(x * b.freq * 0.6 - t * 0.7) * (b.amp * 0.5);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = b.color;
        ctx.fill();
      });
    };

    raf = window.requestAnimationFrame(renderWave);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useGSAP(
    () => {
      const el = sectionRef.current;
      if (!el) return;

      ScrollTrigger.create({
        trigger: el,
        start: 'top 48%',
        end: 'bottom 48%',
        onToggle: (self) => {
          if (self.isActive) setActiveChapter('display');
        },
      });

      if (frameRef.current) {
        gsap.fromTo(
          frameRef.current,
          { clipPath: 'inset(18% 22% 18% 22% round 48px)', scale: 0.92 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 28px)',
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 75%',
              end: 'center center',
              scrub: 1,
            },
          }
        );
      }

      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { scale: 1.18, letterSpacing: '-0.06em' },
          {
            scale: 1,
            letterSpacing: '-0.03em',
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 80%',
              end: 'center center',
              scrub: 1,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  const studioPhoto = CURATED_PHOTOS[0];

  return (
    <section
      id="display"
      ref={sectionRef}
      className="relative z-20 mx-auto max-w-6xl scroll-mt-20 px-6 py-28 sm:px-12"
    >
      <div className="studio-glass mb-10 max-w-2xl rounded-3xl p-6 sm:p-8">
        <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#0071e3]">
          Chapter 02 · Kinetic Mask Reveal
        </span>
        <h2
          ref={titleRef}
          className="mt-3 text-4xl font-semibold tracking-tight text-[#111317] sm:text-6xl"
        >
          One billion colors. Zero backlight bloom.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-[#5a606c] sm:text-lg">
          {studioPhoto.subtitle} Scroll scales the optical mask over live P3 canvas waves and
          studio photography.
        </p>
      </div>

      <div
        ref={frameRef}
        className="relative h-[64vh] min-h-[440px] w-full overflow-hidden rounded-[28px] border border-[#111317]/10 bg-white shadow-2xl"
      >
        <Image
          src={studioPhoto.url}
          alt={studioPhoto.alt}
          fill
          sizes="(max-width: 1200px) 100vw, 1152px"
          className="object-cover opacity-80"
        />
        <canvas
          ref={waveCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full mix-blend-multiply"
        />

        <div className="relative z-10 flex h-full flex-col justify-between bg-gradient-to-t from-white/90 via-white/25 to-transparent p-8 sm:p-12">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-white/90 px-3.5 py-1 font-mono text-[11px] font-semibold text-[#111317] shadow-sm">
              1,600 NITS PEAK
            </span>
            <span className="rounded-full bg-white/90 px-3.5 py-1 font-mono text-[11px] font-semibold text-[#0071e3] shadow-sm">
              120HZ PRO-ADAPTIVE
            </span>
          </div>

          <div className="max-w-xl">
            <h3 className="text-2xl font-semibold tracking-tight text-[#111317] sm:text-4xl">
              {studioPhoto.title}
            </h3>
            <p className="mt-2 text-sm text-[#3b3f47] sm:text-base">
              Nano-etched glass diffuses studio spotlights across a 3024 × 1964 pixel canvas while
              preserving deep true-black contrast.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
