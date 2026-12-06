# 05 — Open-Source Benchmarks & Architectural Synthesis

## Benchmarked Repositories

Before designing **LuminaBook Air M4**, three open-source repositories were inspected directly for dependencies, folder organization, lighting setup, and scroll choreography patterns:

1. **[Itssanthoshhere/Macbook-Landing-Page](https://github.com/Itssanthoshhere/Macbook-Landing-Page)** (22 stars, React 19 + Three.js `0.180.0` + GSAP `3.13.0` + Zustand `5.0.8`)
   - **What it does well**: Clean separation between `src/components/three/`, `src/components/models/`, `src/constants/`, and `src/store/index.js`. Uses GSAP `ScrollTrigger` pinning (`pin: true, scrub: 1`) paired with Zustand texture/model state changes.
   - **Limitations we eliminate**: Relies heavily on `<video>` files (`/videos/game.mp4`, `/videos/feature-*.mp4`) for screen textures and showcase sections, uses legacy WebGL (`@react-three/fiber` WebGL context), and loads static `.glb` models without internal thermal/X-ray shaders.

2. **[WhiiteRose/Apple](https://github.com/WhiiteRose/Apple)** (React 19.2 + Three.js `0.183.2` + GSAP `3.14.2` + Tailwind CSS v4)
   - **What it does well**: Demonstrates balanced multi-angle studio lighting (`StudioLights.jsx`) combining soft rectangular environment lightformers with three directional/spot fill lights to define metallic chamfers without blowing out highlights.
   - **Limitations we eliminate**: Uses dark backdrop aesthetics and static pre-baked materials instead of procedural Silver Studio Light PBR reflections and interactive shader morphing.

3. **[Alchemist0823/three.quarks](https://github.com/Alchemist0823/three.quarks)** (1,419 stars, `three.quarks@0.18.0`)
   - **What it does well**: High-performance batched particle simulation (`BatchedRenderer`) with dedicated `three.quarks/webgpu` subpath using TSL node materials so particles render natively inside `WebGPURenderer` (WGSL) and WebGL2 fallback.

4. **[blendi-remade/dioramas](https://github.com/blendi-remade/dioramas)** (988 stars, `three@0.186.1`, `gsap@3.15.0`, `lenis@1.3.26`)
   - **Inspected files**: `README.md`, `package.json`, `docs/ENGINE.md`, `docs/briefs/velocity.md`, `examples/velocity/studio.js`, `examples/velocity/main.js`, `src/core/engine.js`, `src/core/input.js`, `src/core/reflector.js`, `src/core/ui.js`.
   - **Techniques adopted now**:
     - **Studio Floor Mat (`studio.js`)**: Procedural canvas floor texture with radial-faded 1 cm / 5 cm engineering grid and millimeter ruler for tactile industrial-design scale on gallery white.
     - **Frame-Rate-Independent Exponential Damping (`damp`)**: Smooths camera, pointer parallax, and shader uniforms consistently across 60 Hz and 120 Hz displays.
     - **Section State Choreography (`STATES`)**: Maps each scroll chapter to explicit camera `position`, `lookAt`, `fov`, `yaw`, and `lidAngle` targets.
     - **Context-Aware Cursor & Radial Preloader (`ui.js`, `style.css`)**: Minimal ring/dot cursor with `link`/`drag`/`label` states and clean SVG dial reveal during `WebGPURenderer.init()` + HDRI loading.
     - **Tab-Visibility Pause**: Halts simulation clock when `document.hidden` is true to save GPU battery.
   - **Techniques saved for future 3D projects**:
     - Multi-stop Playwright screenshot review harness (`scripts/review.mjs`) and Meshopt + WebP GLB asset optimization pipeline (`scripts/optimize.mjs`) for AI-generated Meshy/GLB dioramas.
     - Raymarched volumetric spotlight post-processing (`src/core/volumetric.js`) and half-float mipmapped `PlanarReflection` (`src/core/reflector.js`).

## Architectural Upgrades in LuminaBook Air M4

| Area | Benchmark Pattern | LuminaBook Air M4 Upgrade |
| :--- | :--- | :--- |
| **Renderer** | Legacy `WebGLRenderer` | `WebGPURenderer` (`three/webgpu`) with `await renderer.init()`, automatic WebGL2 fallback, and `device.lost` recovery |
| **Shaders** | Static PBR or `<video>` textures | Pure **TSL** (`three/tsl`) `MeshStandardNodeMaterial` for dynamic display waves, X-ray wireframe cutaways, and thermal heatmaps |
| **Media Strategy** | Embedded MP4 video tags | Zero `<video>` tags: live TSL display shaders + HTML 2D Canvas waves + verified Unsplash studio photos + Poly Haven HDRI |
| **Smooth Scroll** | Native browser scroll + GSAP | `Lenis` (`autoRaf={false}`) synchronized inside `gsap.ticker` with `lagSmoothing(0)` |
| **Interactivity** | Color & size switcher only | Finish switcher + real-time **Workload & Thermal Simulator** driving GPU heatmap TSL uniforms and `three.quarks/webgpu` cooling airflow + optional Web Audio |
