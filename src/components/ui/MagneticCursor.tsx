'use client';

import { useEffect, useRef, useState } from 'react';
import { useLuminaStore } from '@/store/useLuminaStore';

/**
 * Custom damped ring-and-dot cursor for fine-pointer desktop devices.
 * Reads data-cursor="link" | "drag" | "label" and data-cursor-label attributes.
 */
export function MagneticCursor() {
  const cursor = useLuminaStore((s) => s.cursor);
  const setCursor = useLuminaStore((s) => s.setCursor);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);
    document.documentElement.classList.add('lumina-has-cursor');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      const el = document.elementFromPoint(e.clientX, e.clientY);
      const tagged = el?.closest<HTMLElement>('[data-cursor]');
      if (tagged) {
        const attrMode = tagged.getAttribute('data-cursor');
        const label = tagged.getAttribute('data-cursor-label') ?? '';
        if (attrMode === 'link' || attrMode === 'drag' || attrMode === 'label') {
          setCursor(attrMode, label);
        } else {
          setCursor('default', '');
        }
      } else if (el?.closest('a, button, input[type="range"]')) {
        setCursor('link', '');
      } else {
        setCursor('default', '');
      }
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('lumina-has-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [setCursor]);

  if (!enabled) return null;

  const expanded = cursor.mode !== 'default';
  const hasLabel = cursor.label.length > 0;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] hidden md:block"
    >
      <div
        ref={ringRef}
        className="fixed left-0 top-0 -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#111317]/40 transition-[width,height,margin,border-color,background-color] duration-200"
        style={{
          width: hasLabel ? 84 : expanded ? 56 : 40,
          height: hasLabel ? 84 : expanded ? 56 : 40,
          marginLeft: hasLabel ? -42 : expanded ? -28 : -20,
          marginTop: hasLabel ? -42 : expanded ? -28 : -20,
          backgroundColor: hasLabel ? 'rgba(17, 19, 23, 0.88)' : 'transparent',
          backdropFilter: hasLabel ? 'blur(4px)' : 'none',
        }}
      >
        {hasLabel && (
          <span className="font-mono text-[10px] font-medium tracking-[0.14em] text-white uppercase">
            {cursor.label}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        className="fixed left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-[#111317] transition-opacity duration-150"
        style={{ opacity: expanded ? 0 : 1 }}
      />
    </div>
  );
}
