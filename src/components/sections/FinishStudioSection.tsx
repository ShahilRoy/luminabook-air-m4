'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Check } from 'lucide-react';
import { FINISH_OPTIONS, type FinishId } from '@/constants/productData';
import { useLuminaStore } from '@/store/useLuminaStore';
import { playFinishSnap } from '@/lib/webAudio';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 5: Interactive Finish Studio Switcher.
 * Smoothly interpolates PBR aluminum baseColor, roughness, and environment tint across 4 finishes.
 */
export function FinishStudioSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const activeFinishId = useLuminaStore((s) => s.activeFinishId);
  const soundEnabled = useLuminaStore((s) => s.soundEnabled);
  const setFinish = useLuminaStore((s) => s.setFinish);
  const setActiveChapter = useLuminaStore((s) => s.setActiveChapter);
  const setShaderXrayOverride = useLuminaStore((s) => s.setShaderXrayOverride);

  useGSAP(
    () => {
      const el = sectionRef.current;
      if (!el) return;

      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 45%',
        onEnter: () => {
          setShaderXrayOverride(null);
          setActiveChapter('finish');
        },
        onEnterBack: () => {
          setShaderXrayOverride(null);
          setActiveChapter('finish');
        },
      });
    },
    { scope: sectionRef }
  );

  const selectedFinish =
    FINISH_OPTIONS.find((f) => f.id === activeFinishId) ?? FINISH_OPTIONS[0];

  const handlePickFinish = (id: FinishId) => {
    setFinish(id);
    playFinishSnap(soundEnabled);
  };

  return (
    <section
      id="finish"
      ref={sectionRef}
      className="relative z-20 mx-auto flex min-h-screen max-w-6xl items-center px-6 py-24 sm:px-12"
    >
      <div className="studio-glass w-full max-w-md rounded-[28px] p-7 sm:p-9">
        <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#0071e3]">
          Chapter 05 · Finish Studio
        </span>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111317] sm:text-4xl">
          Four anodized studio finishes.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#5a606c]">
          Select an alloy below to update real-time PBR metalness, brushed roughness, and studio
          HDRI reflections.
        </p>

        <div className="mt-7 grid grid-cols-2 gap-3">
          {FINISH_OPTIONS.map((finish) => {
            const active = finish.id === activeFinishId;
            return (
              <button
                key={finish.id}
                type="button"
                onClick={() => handlePickFinish(finish.id)}
                data-cursor="label"
                data-cursor-label={finish.label.toUpperCase()}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-[#0071e3] bg-white shadow-sm ring-2 ring-[#0071e3]/20'
                    : 'border-[#111317]/10 bg-white/60 hover:bg-white'
                }`}
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    backgroundColor: finish.swatchHex,
                    borderColor: finish.borderHex,
                  }}
                >
                  {active && <Check className="h-3.5 w-3.5 text-[#111317]" />}
                </span>
                <span className="text-xs font-semibold text-[#111317]">{finish.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-[#111317]/8 bg-white/75 p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a606c]">
            Active Surface Material
          </div>
          <div className="mt-1 text-base font-semibold text-[#111317]">
            {selectedFinish.label}
          </div>
          <div className="mt-0.5 text-xs text-[#5a606c]">{selectedFinish.tagline}</div>
        </div>
      </div>
    </section>
  );
}
