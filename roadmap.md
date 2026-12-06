# Implementation Roadmap — LuminaBook Air M4

## Phase 1 — Project Scaffold & Synchronized Scroll Core
- Initialize Next.js `16.5.0` (App Router, TypeScript strict mode, Tailwind CSS `4.3.5`) in `C:\Users\Shahil\.gemini\antigravity\scratch\luminabook-air-m4`.
- Install verified packages: `three@0.187.0`, `@types/three@0.187.0`, `three.quarks@0.18.0`, `gsap@3.15.1`, `@gsap/react@2.1.2`, `lenis@1.3.30`, `framer-motion@15.0.1`, `zustand@5.1.0`, `lucide-react@1.88.0`.
- Configure `globals.css` (`@theme` Silver Studio Light palette), `SmoothScrollProvider.tsx` (`Lenis` + `gsap.ticker`), `useLuminaStore.ts`, and `next.config.ts` (`images.unsplash.com` remote pattern).

## Phase 2 — WebGPU Stage, Procedural 3D Hardware & TSL Shaders
- Build `LuminaStage.tsx` with `WebGPURenderer`, `await renderer.init()`, `HDRLoader` (`studio_small_08_1k.hdr` + fallback studio light rig), clamped `delta < 0.1s`, adaptive DPR, and `device.lost` handler.
- Build `LaptopRig.tsx` with procedural precision unibody geometry: rounded aluminum base, recessed keyboard well + individual keycaps, glass trackpad, Thunderbolt/MagSafe side ports, internal M4 silicon die + copper heat pipe assembly, and articulated `108-degree` display lid pivot.
- Implement `tslShaders.ts` using `three/tsl` nodes:
  1. Brushed anodized aluminum PBR finish (`uFinishColor`, `uXrayMix`, `uThermalMix`).
  2. Live animated OLED Retina display shader (smooth studio color gradients reacting to scroll and thermal load — zero video files).
  3. Internal silicon die + thermal heatmap node material (`uThermalLoad`).
- Build `AirflowParticles.tsx` using `three.quarks/webgpu` (`BatchedRenderer` + rear vent airflow particles scaled by `thermalLoad`).

## Phase 3 — 6-Chapter Scroll Choreography & Canvas/SVG Graphics
- **Chapter 1 (`HeroSection.tsx`)**: Pinned edge-to-open lid choreography and floating telemetry badge (`WebGPU` / `WebGL2 Fallback` indicator).
- **Chapter 2 (`DisplayMaskSection.tsx`)**: Kinetic SVG text mask scaling over live HTML 2D Canvas fluid gamut waves and curated studio photo (`photo-1611186871348-b1ce696e52c9`).
- **Chapter 3 (`HorizontalStripSection.tsx`)**: Pinned vertical-to-horizontal scroll gallery highlighting `11.3 mm` thinness, ports, and Unsplash workspace photography.
- **Chapter 4 (`ThermalSiliconSection.tsx`)**: Scroll-triggered X-ray + Thermal shader morphing paired with the interactive **Workload & Thermal Simulator** slider.
- **Chapter 5 (`FinishStudioSection.tsx`)**: Interactive 4-finish studio switcher (`Silver`, `Starlight`, `Space Gray`, `Sky Aluminum`).
- **Chapter 6 (`ConfiguratorFooter.tsx`)**: Interactive hardware builder with live pricing and `localStorage` persistence.

## Phase 4 — Interactive Polish, Web Audio & Verification
- Add `webAudio.ts` (synthesized subtle mechanical click, hinge sweep, finish snap — muted by default with top-bar toggle) and `MagneticCursor.tsx`.
- Verify zero `any` types, zero `// TODO` stubs, `tsc --noEmit`, `npm run build`, and live browser inspection of the running app (including WebGPU/WebGL2 rendering, scroll milestones, finish switching, and thermal slider).
