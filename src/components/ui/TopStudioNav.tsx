'use client';

import { Volume2, VolumeX, Cpu } from 'lucide-react';
import { useLuminaStore } from '@/store/useLuminaStore';
import { playMechanicalClick } from '@/lib/webAudio';

/**
 * Floating top studio navigation bar with section anchors, live renderer badge, and sound toggle.
 */
export function TopStudioNav() {
  const soundEnabled = useLuminaStore((s) => s.soundEnabled);
  const toggleSound = useLuminaStore((s) => s.toggleSound);
  const rendererBackend = useLuminaStore((s) => s.rendererBackend);
  const activeChapter = useLuminaStore((s) => s.activeChapter);

  const backendLabel =
    rendererBackend === 'webgpu'
      ? 'WebGPU Active'
      : rendererBackend === 'webgl2'
        ? 'WebGL2 Fallback'
        : 'Initializing GPU';

  const handleToggle = () => {
    const next = !soundEnabled;
    toggleSound();
    playMechanicalClick(next);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 py-3 sm:px-8">
      <nav className="studio-glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5">
        <a
          href="#hero"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#111317]"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#111317]" />
          <span>LuminaBook Air</span>
          <span className="rounded-full bg-[#111317]/6 px-2 py-0.5 font-mono text-[10px] font-medium text-[#5a606c]">
            M4
          </span>
        </a>

        <div className="hidden items-center gap-6 text-xs font-medium text-[#5a606c] md:flex">
          {[
            { id: 'display', label: 'Display' },
            { id: 'strip', label: 'Thinness' },
            { id: 'thermal', label: 'Thermal & X-Ray' },
            { id: 'finish', label: 'Finishes' },
            { id: 'configurator', label: 'Configure' },
          ].map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`transition-colors hover:text-[#111317] ${
                activeChapter === item.id ? 'font-semibold text-[#111317]' : ''
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="hidden items-center gap-1.5 rounded-full border border-[#111317]/10 bg-white/70 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#5a606c] sm:flex"
            title="Live 3D graphics pipeline backend"
          >
            <Cpu className="h-3 w-3 text-[#0071e3]" />
            <span>{backendLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleToggle}
            aria-label={soundEnabled ? 'Mute synthesized audio' : 'Enable synthesized audio'}
            data-cursor="label"
            data-cursor-label={soundEnabled ? 'MUTE' : 'AUDIO'}
            className="flex items-center gap-1.5 rounded-full border border-[#111317]/12 bg-white px-3 py-1.5 text-xs font-medium text-[#111317] transition hover:bg-[#111317] hover:text-white"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>

          <a
            href="#configurator"
            className="rounded-full bg-[#0071e3] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#0062c4]"
          >
            Buy
          </a>
        </div>
      </nav>
    </header>
  );
}
