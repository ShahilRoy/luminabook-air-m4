# 02 — Component Flow & 6-Chapter Experience (`LuminaBook Air M4`)

## Architecture Overview

The page splits responsibilities cleanly between **DOM Choreography** (GSAP + Lenis + Framer Motion) and a **Persistent 3D Stage** (`WebGPURenderer` + TSL Materials + `three.quarks/webgpu`).

**Zustand** acts as the zero-overhead bridge. Scroll timelines update normalized progress values (`0..1`) and active chapter markers in Zustand, while the 3D render loop reads those values without triggering React re-renders on every frame.

## C4 Level 2 — Container & Component Diagram

```mermaid
flowchart LR
    subgraph Browser["Browser Runtime"]
        Lenis["Lenis Smooth Scroll (autoRaf=false)"]
        Ticker["Unified GSAP Ticker (60fps+ Sync)"]
        Store["Zustand Store (Finish, Workload, Chapter, Audio)"]
        Sections["6 Narrative DOM Chapters"]
        Canvas2D["HTML 2D Canvas & SVG Mask Layer"]
        Stage3D["Persistent 3D WebGPU Stage (Three.js + TSL)"]
        Particles["Cooling Airflow Particles (three.quarks/webgpu)"]
        AudioEngine["Web Audio Synthesizer (Muted by Default)"]
    end

    Lenis <-->|"Scroll position"| Ticker
    Ticker -->|"Updates scrollProgress & camera rigs"| Store
    Sections -->|"Reads & writes finish, thermalLoad, config"| Store
    Sections -->|"ScrollTrigger pins & mask animations"| Canvas2D
    Store -->|"Reads uniforms (finishColor, shaderMode, thermalLoad)"| Stage3D
    Store -->|"Drives particle emission speed & color"| Particles
    Sections -->|"Triggers optional click/hinge sound"| AudioEngine
```

## 6-Chapter Narrative & Scroll Choreography

1. **Chapter 1 — Hero Lid Open (`#hero`)**
   - **Visual**: Gallery-white studio backdrop with giant clean editorial headline (`LuminaBook Air M4`).
   - **Scroll Effect**: Pinned 3D laptop sits closed at an edge-on profile, then glides forward as the lid hinges open to `108 degrees` while a live **TSL Liquid Display Shader** blooms across the screen.
2. **Chapter 2 — Kinetic Display & Mask Reveal (`#display-reveal`)**
   - **Visual**: Giant kinetic typography scales and masks over live animated **2D Canvas color-gamut waves** paired with curated Unsplash studio photography (`photo-1611186871348-b1ce696e52c9`).
   - **Scroll Effect**: Clip-path and SVG text-mask expansion triggered by `ScrollTrigger` scrub.
3. **Chapter 3 — Horizontal Port & Thinness Strip (`#horizontal-gallery`)**
   - **Visual**: Seamless horizontal showcase of the `11.3 mm` unibody edge, Thunderbolt/MagSafe port close-ups, and studio photography cards (`photo-1620312841970-bbcbdbcd5cb3`, `photo-1486312338219-ce68d2c6f44d`).
   - **Scroll Effect**: Vertical scroll pins the container and translates track cards horizontally while the 3D laptop sweeps into a side-profile silhouette.
4. **Chapter 4 — Thermal & X-Ray Silicon Section (`#thermal-silicon`)**
   - **Visual**: Scroll-driven **TSL Shader Morphing** transitions the chassis from brushed aluminum into a glowing **Wireframe X-Ray** view revealing the internal M4 logic board, copper heat pipes, and vapor chamber, then into a **Thermal Heatmap**.
   - **Interactivity**: Visitors drag the **Workload & Thermal Simulator** slider (`0%` Idle to `100%` Neural Render) to heat up the GPU die shader and accelerate `three.quarks/webgpu` cooling airflow particles out of the rear vents.
5. **Chapter 5 — Finish Studio Switcher (`#finish-studio`)**
   - **Visual**: Full-width interactive finish studio with floating color swatches (`Silver`, `Starlight`, `Space Gray`, `Sky Aluminum`).
   - **Interactivity**: Switching finishes smoothly interpolates PBR base color, roughness, and studio reflection tint, accompanied by an optional synthesized magnetic snap sound.
6. **Chapter 6 — Interactive Spec Configurator & Footer (`#configurator`)**
   - **Visual**: Crisp Apple-style hardware builder (`13-inch` vs `15-inch`, Unified Memory `16GB–64GB`, SSD `512GB–4TB`) with live price calculation, saved state in `localStorage`, and magnetic CTA button.

## Directory Structure

```text
src/
├── app/
│   ├── globals.css                 # Tailwind v4 @theme tokens (Silver Studio Light)
│   ├── layout.tsx                  # SmoothScrollProvider + font setup + MagneticCursor
│   └── page.tsx                    # 6-chapter page composition + Persistent 3D Stage
├── components/
│   ├── canvas/
│   │   ├── LuminaStage.tsx         # WebGPURenderer lifecycle, HDRLoader, resize, device-loss recovery
│   │   ├── LaptopRig.tsx           # Procedural articulated unibody, lid hinge, keyboard, ports, M4 board
│   │   ├── tslShaders.ts           # TSL node materials: brushed metal, X-ray, thermal heatmap, OLED display
│   │   └── AirflowParticles.tsx    # three.quarks/webgpu cooling vent particle emitter
│   ├── providers/
│   │   └── SmoothScrollProvider.tsx # Lenis + gsap.ticker synchronization
│   ├── sections/
│   │   ├── HeroSection.tsx
│   │   ├── DisplayMaskSection.tsx  # Kinetic SVG mask + live 2D Canvas wave backdrop
│   │   ├── HorizontalStripSection.tsx
│   │   ├── ThermalSiliconSection.tsx
│   │   ├── FinishStudioSection.tsx
│   │   └── ConfiguratorFooter.tsx
│   └── ui/
│       ├── MagneticCursor.tsx      # Custom subtle spring-physics cursor
│       ├── AudioToggle.tsx         # Top nav sound & WebGPU badge HUD
│       └── StudioBackdropCanvas.tsx
├── constants/
│   └── productData.ts              # Finishes, curated photo URLs, HDRI URL, configurator specs
├── lib/
│   └── webAudio.ts                 # Synthesized mechanical click, hinge whoosh, finish snap
└── store/
    └── useLuminaStore.ts           # Zustand state + localStorage configurator persistence
```
