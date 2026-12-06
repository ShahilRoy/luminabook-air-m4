'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLuminaStore } from '@/store/useLuminaStore';

const TICK_COUNT = 36;

/**
 * Precision radial-tick studio preloader inspired by industrial optical gauges.
 * Reveals the live WebGPU stage once initialization and studio HDRI compile finish.
 */
export function StudioPreloader() {
  const sceneReady = useLuminaStore((s) => s.sceneReady);
  const loadProgress = useLuminaStore((s) => s.loadProgress);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (sceneReady) {
      const timer = window.setTimeout(() => setDismissed(true), 420);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [sceneReady]);

  const pct = Math.min(100, Math.max(0, Math.round(loadProgress * 100)));
  const activeTicks = Math.round((pct / 100) * TICK_COUNT);

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#fafafc] text-[#111317]"
        >
          <div className="relative flex h-44 w-44 items-center justify-center">
            <svg viewBox="0 0 180 180" className="absolute inset-0 h-full w-full">
              <circle
                cx="90"
                cy="90"
                r="74"
                fill="none"
                stroke="#111317"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
              {Array.from({ length: TICK_COUNT }).map((_, i) => {
                const angle = (i / TICK_COUNT) * Math.PI * 2 - Math.PI / 2;
                const major = i % 3 === 0;
                const rInner = major ? 62 : 66;
                const rOuter = 72;
                const x1 = 90 + Math.cos(angle) * rInner;
                const y1 = 90 + Math.sin(angle) * rInner;
                const x2 = 90 + Math.cos(angle) * rOuter;
                const y2 = 90 + Math.sin(angle) * rOuter;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#111317"
                    strokeWidth={major ? 1.5 : 1}
                    strokeOpacity={i < activeTicks ? 0.92 : 0.14}
                  />
                );
              })}
            </svg>
            <div className="text-center">
              <div className="font-mono text-2xl font-semibold tabular-nums tracking-tight">
                {pct}%
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#5a606c]">
                WebGPU Studio
              </div>
            </div>
          </div>

          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-[#5a606c]">
            Compiling TSL Shaders &amp; Studio Lighting
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
