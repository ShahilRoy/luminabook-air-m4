# 01 — System Context Architecture (`LuminaBook Air M4`)

## Purpose

**LuminaBook Air M4** is an interactive, scroll-choreographed 3D product landing page inspired by flagship laptop launches. It renders all motion, lighting, and visual effects live in the browser without video files.

## Visual & Technical Philosophy

- **Aesthetic**: Silver Studio Light (gallery white `#FAFAFC`, subtle slate `#F1F3F6`, brushed aluminum PBR surfaces, soft studio contact shadows).
- **Zero Video Playback**: All screen visuals, thermal heatmaps, X-ray overlays, and reveal backdrops use **TSL** (Three.js Shading Language — a node-based shader system), **HTML 2D Canvas**, **SVG**, and curated still photography.
- **WebGPU First**: The 3D viewport uses `WebGPURenderer` (`three/webgpu`), which compiles shaders to **WGSL** (WebGPU Shading Language) and falls back automatically to WebGL2 on unsupported browsers.

## C4 Level 1 — System Context Diagram

```mermaid
flowchart TB
    Visitor["Visitor (Desktop or Mobile Browser)"]
    App["LuminaBook Air M4 Web App (Next.js 16 + Three.js WebGPU)"]
    PolyHaven["Poly Haven CDN (studio_small_08_1k.hdr)"]
    Unsplash["Unsplash CDN (Curated Studio Photography)"]
    WebAudio["Browser Web Audio API (Synthesized Micro-Sounds)"]
    Storage["Browser LocalStorage (Saved Laptop Configurator)"]

    Visitor -->|"Scrolls, drags slider, switches finishes"| App
    App -->|"Loads HDRI environment map"| PolyHaven
    App -->|"Loads high-res photography for mask reveals"| Unsplash
    App -->|"Generates optional mechanical clicks and chimes"| WebAudio
    App -->|"Persists selected finish, memory, and storage"| Storage
```

## External Resources & Compatibility Matrix

| Dependency | Verified Version | Role | Compatibility Notes |
| :--- | :--- | :--- | :--- |
| `next` | `16.5.0` | App Router framework and SSR shell | Client boundary (`"use client"`) wraps 3D canvas and Lenis |
| `react` / `react-dom` | `19.x` | UI component tree | Compatible with `@gsap/react@2.1.2` and `lenis/react` |
| `tailwindcss` | `4.3.5` | CSS-first styling via `@theme` | Uses `@import "tailwindcss";` in `globals.css` |
| `three` | `0.187.0` | Core 3D math, WebGPURenderer, TSL | Import from `three/webgpu`, `three/tsl`, `HDRLoader` |
| `three.quarks` | `0.18.0` | Cooling airflow particle simulation | Import from `three.quarks/webgpu` for TSL compatibility |
| `gsap` & `@gsap/react` | `3.15.1` / `2.1.2` | Pinned scroll timelines and triggers | Syncs with Lenis via `gsap.ticker` |
| `lenis` | `1.3.30` | Smooth momentum scroll | Uses `lenis/react` with `autoRaf={false}` |
| `framer-motion` | `15.0.1` | Interactive UI transitions and modals | Handles HUD controls, configurator, and magnetic cursor |
| `zustand` | `5.1.0` | Shared state between DOM and 3D scene | Bridges scroll progress, finish swatch, and thermal load |
| `lucide-react` | `1.88.0` | Minimalist hardware and control icons | Tree-shaken SVG icon components |
