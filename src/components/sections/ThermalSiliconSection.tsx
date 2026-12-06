'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Flame, ScanLine, Wind } from 'lucide-react';
import { useLuminaStore } from '@/store/useLuminaStore';
import { playMechanicalClick, playThermalPulse } from '@/lib/webAudio';

gsap.registerPlugin(ScrollTrigger);

const WORKLOAD_PRESETS = [
  { label: 'Idle Web', load: 0.18 },
  { label: '4K ProRes', load: 0.58 },
  { label: 'Neural Render', load: 0.94 },
] as const;

/**
 * Chapter 4: Scroll-Driven TSL X-Ray + Thermal Shader Morphing & Interactive Workload Simulator.
 * Drives live GPU thermal shaders and three.quarks/webgpu rear-vent cooling airflow particles.
 */
export function ThermalSiliconSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const thermalLoad = useLuminaStore((s) => s.thermalLoad);
  const shaderXrayOverride = useLuminaStore((s) => s.shaderXrayOverride);
  const soundEnabled = useLuminaStore((s) => s.soundEnabled);
  const setThermalLoad = useLuminaStore((s) => s.setThermalLoad);
  const setShaderXrayOverride = useLuminaStore((s) => s.setShaderXrayOverride);
  const setActiveChapter = useLuminaStore((s) => s.setActiveChapter);

  useGSAP(
    () => {
      const el = sectionRef.current;
      if (!el) return;

      ScrollTrigger.create({
        trigger: el,
        start: 'top 48%',
        end: 'bottom 48%',
        onToggle: (self) => {
          if (self.isActive) setActiveChapter('thermal');
        },
      });
    },
    { scope: sectionRef }
  );

  const dieTempC = Math.round(34 + thermalLoad * 52);
  const airflowCfm = (1.2 + thermalLoad * 14.6).toFixed(1);
  const powerWatts = Math.round(6 + thermalLoad * 36);
  const xrayActive = shaderXrayOverride === null || shaderXrayOverride > 0.3;

  const handleLoadChange = (value: number) => {
    setThermalLoad(value);
    playThermalPulse(soundEnabled, value);
  };

  const handleXrayToggle = () => {
    const next = xrayActive ? 0.0 : 0.78;
    setShaderXrayOverride(next);
    playMechanicalClick(soundEnabled);
  };

  return (
    <section
      id="thermal"
      ref={sectionRef}
      className="relative z-20 mx-auto flex min-h-screen max-w-6xl scroll-mt-20 items-center px-6 py-28 sm:px-12"
    >
      <div className="studio-glass w-full max-w-lg rounded-[28px] p-7 sm:p-9">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#ff5b1a]">
            Chapter 04 · TSL Thermal &amp; X-Ray
          </span>
          <button
            type="button"
            onClick={handleXrayToggle}
            data-cursor="label"
            data-cursor-label="X-RAY"
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition ${
              xrayActive
                ? 'bg-[#111317] text-white'
                : 'border border-[#111317]/15 bg-white text-[#111317]'
            }`}
          >
            <ScanLine className="h-3 w-3" />
            <span>{xrayActive ? 'X-Ray On' : 'X-Ray Off'}</span>
          </button>
        </div>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111317] sm:text-4xl">
          See inside the M4 thermal envelope.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#5a606c]">
          Scroll morphs the aluminum chassis into a CAD X-ray view revealing the M4 silicon die and
          vapor chamber. Drag the workload slider to drive real-time heat shaders and GPU airflow
          particles.
        </p>

        <div className="mt-7">
          <div className="mb-2 flex items-center justify-between text-xs font-medium">
            <span className="text-[#111317]">Compute Workload</span>
            <span className="font-mono font-semibold text-[#ff5b1a]">
              {Math.round(thermalLoad * 100)}% Load
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={thermalLoad}
            aria-label="Compute workload intensity"
            onChange={(e) => handleLoadChange(Number.parseFloat(e.target.value))}
            className="studio-slider w-full"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            {WORKLOAD_PRESETS.map((preset) => {
              const active = Math.abs(thermalLoad - preset.load) < 0.06;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleLoadChange(preset.load)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#111317] text-white'
                      : 'border border-[#111317]/12 bg-white/80 text-[#3b3f47] hover:bg-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7 grid grid-cols-3 gap-3 border-t border-[#111317]/10 pt-5">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#5a606c]">
              <Flame className="h-3.5 w-3.5 text-[#ff5b1a]" />
              <span>Die Temp</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#111317]">
              {dieTempC}°C
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#5a606c]">
              <Wind className="h-3.5 w-3.5 text-[#0071e3]" />
              <span>Airflow</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#111317]">
              {airflowCfm}
              <span className="ml-0.5 text-xs font-normal text-[#5a606c]">CFM</span>
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#5a606c]">
              Package
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#111317]">
              {powerWatts}W
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
