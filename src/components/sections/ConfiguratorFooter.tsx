'use client';

import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import {
  BASE_PRICE_USD,
  FINISH_OPTIONS,
  MEMORY_OPTIONS,
  SIZE_OPTIONS,
  STORAGE_OPTIONS,
} from '@/constants/productData';
import { useLuminaStore } from '@/store/useLuminaStore';
import { playFinishSnap, playMechanicalClick } from '@/lib/webAudio';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 6: Interactive Spec Configurator & Studio Footer.
 * Persists selected hardware options in localStorage via Zustand middleware.
 */
export function ConfiguratorFooter() {
  const sectionRef = useRef<HTMLElement>(null);
  const [reserved, setReserved] = useState(false);

  const activeFinishId = useLuminaStore((s) => s.activeFinishId);
  const sizeId = useLuminaStore((s) => s.sizeId);
  const memoryId = useLuminaStore((s) => s.memoryId);
  const storageId = useLuminaStore((s) => s.storageId);
  const soundEnabled = useLuminaStore((s) => s.soundEnabled);
  const setSizeId = useLuminaStore((s) => s.setSizeId);
  const setMemoryId = useLuminaStore((s) => s.setMemoryId);
  const setStorageId = useLuminaStore((s) => s.setStorageId);
  const setFinish = useLuminaStore((s) => s.setFinish);
  const setActiveChapter = useLuminaStore((s) => s.setActiveChapter);

  useGSAP(
    () => {
      const el = sectionRef.current;
      if (!el) return;

      ScrollTrigger.create({
        trigger: el,
        start: 'top 65%',
        end: 'bottom bottom',
        onEnter: () => setActiveChapter('configurator'),
        onEnterBack: () => setActiveChapter('configurator'),
      });
    },
    { scope: sectionRef }
  );

  const sizeSpec = SIZE_OPTIONS.find((o) => o.id === sizeId) ?? SIZE_OPTIONS[0];
  const memSpec = MEMORY_OPTIONS.find((o) => o.id === memoryId) ?? MEMORY_OPTIONS[1];
  const storSpec = STORAGE_OPTIONS.find((o) => o.id === storageId) ?? STORAGE_OPTIONS[1];
  const finishSpec = FINISH_OPTIONS.find((f) => f.id === activeFinishId) ?? FINISH_OPTIONS[0];

  const totalPrice =
    BASE_PRICE_USD + sizeSpec.priceDeltaUsd + memSpec.priceDeltaUsd + storSpec.priceDeltaUsd;

  const handleReserve = () => {
    setReserved(true);
    playFinishSnap(soundEnabled);
    window.setTimeout(() => setReserved(false), 3200);
  };

  return (
    <footer
      id="configurator"
      ref={sectionRef}
      className="relative z-20 mx-auto max-w-6xl px-6 pb-20 pt-24 sm:px-12"
    >
      <div className="studio-glass rounded-[32px] p-7 sm:p-12">
        <div className="flex flex-col justify-between gap-6 border-b border-[#111317]/10 pb-8 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#0071e3]">
              Chapter 06 · Build Your LuminaBook
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111317] sm:text-5xl">
              Configure LuminaBook Air M4.
            </h2>
          </div>

          <div className="text-left md:text-right">
            <div className="font-mono text-xs uppercase tracking-wider text-[#5a606c]">
              Estimated Total
            </div>
            <div className="font-mono text-4xl font-semibold tabular-nums text-[#111317]">
              ${totalPrice.toLocaleString('en-US')}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Size + Finish */}
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-[#111317]">1. Display Size</h3>
              <div className="mt-3 space-y-2.5">
                {SIZE_OPTIONS.map((opt) => {
                  const active = opt.id === sizeId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSizeId(opt.id as '13-inch' | '15-inch');
                        playMechanicalClick(soundEnabled);
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                        active
                          ? 'border-[#0071e3] bg-white ring-2 ring-[#0071e3]/20'
                          : 'border-[#111317]/10 bg-white/60 hover:bg-white'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#111317]">{opt.label}</div>
                        <div className="text-xs text-[#5a606c]">{opt.detail}</div>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#111317]">
                        {opt.priceDeltaUsd === 0 ? 'Included' : `+$${opt.priceDeltaUsd}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#111317]">2. Anodized Finish</h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {FINISH_OPTIONS.map((f) => {
                  const active = f.id === activeFinishId;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFinish(f.id);
                        playFinishSnap(soundEnabled);
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-[#0071e3] bg-white text-[#111317] ring-2 ring-[#0071e3]/20'
                          : 'border-[#111317]/10 bg-white/65 text-[#5a606c] hover:bg-white'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border"
                        style={{ backgroundColor: f.swatchHex, borderColor: f.borderHex }}
                      />
                      <span>{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Unified Memory */}
          <div>
            <h3 className="text-sm font-semibold text-[#111317]">3. Unified Memory</h3>
            <div className="mt-3 space-y-2.5">
              {MEMORY_OPTIONS.map((opt) => {
                const active = opt.id === memoryId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMemoryId(opt.id as '16gb' | '24gb' | '32gb' | '64gb');
                      playMechanicalClick(soundEnabled);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                      active
                        ? 'border-[#0071e3] bg-white ring-2 ring-[#0071e3]/20'
                        : 'border-[#111317]/10 bg-white/60 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#111317]">{opt.label}</div>
                      <div className="text-xs text-[#5a606c]">{opt.detail}</div>
                    </div>
                    <span className="font-mono text-xs font-medium text-[#111317]">
                      {opt.priceDeltaUsd === 0 ? 'Included' : `+$${opt.priceDeltaUsd}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Storage + Summary */}
          <div className="flex flex-col justify-between space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-[#111317]">4. PCIe SSD Storage</h3>
              <div className="mt-3 space-y-2.5">
                {STORAGE_OPTIONS.map((opt) => {
                  const active = opt.id === storageId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setStorageId(opt.id as '512gb' | '1tb' | '2tb' | '4tb');
                        playMechanicalClick(soundEnabled);
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                        active
                          ? 'border-[#0071e3] bg-white ring-2 ring-[#0071e3]/20'
                          : 'border-[#111317]/10 bg-white/60 hover:bg-white'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#111317]">{opt.label}</div>
                        <div className="text-xs text-[#5a606c]">{opt.detail}</div>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#111317]">
                        {opt.priceDeltaUsd === 0 ? 'Included' : `+$${opt.priceDeltaUsd}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#111317]/10 bg-white p-5">
              <div className="text-xs font-medium text-[#5a606c]">
                {sizeSpec.label} · {finishSpec.label} · {memSpec.label} · {storSpec.label}
              </div>
              <button
                type="button"
                onClick={handleReserve}
                data-cursor="label"
                data-cursor-label="RESERVE"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#0071e3] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0062c4]"
              >
                {reserved ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Configuration Saved Locally</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Save Custom Build · ${totalPrice.toLocaleString('en-US')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center justify-between gap-3 px-2 text-xs text-[#5a606c] sm:flex-row">
        <span>LuminaBook Air M4 — Real-Time Three.js WebGPU, TSL &amp; GSAP Showcase (Zero Video).</span>
        <span>Studio HDRI: Poly Haven · Editorial Photography: Unsplash</span>
      </div>
    </footer>
  );
}
