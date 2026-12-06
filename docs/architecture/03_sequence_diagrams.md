# 03 — Sequence Diagrams (`LuminaBook Air M4`)

## 1. Boot, WebGPU Initialization & Lenis-GSAP Sync

```mermaid
sequenceDiagram
    participant Browser
    participant Provider as SmoothScrollProvider
    participant Stage as LuminaStage (WebGPU)
    participant HDR as HDRLoader (Poly Haven)
    participant Loop as Animation Loop

    Browser->>Provider: Mount React tree
    Provider->>Provider: Initialize ReactLenis (autoRaf=false)
    Provider->>Loop: Register lenis.raf(time * 1000) in gsap.ticker
    Browser->>Stage: Mount canvas element
    Stage->>Stage: Create WebGPURenderer (antialias, ACESFilmicToneMapping)
    Stage->>Stage: await renderer.init() (auto-falls back to WebGL2 if needed)
    Stage->>Stage: Attach device.lost recovery handler (when WebGPU active)
    Stage->>HDR: Load studio_small_08_1k.hdr (with procedural fallback lights)
    HDR-->>Stage: Set scene.environment with EquirectangularReflectionMapping
    Stage->>Loop: Start requestAnimationFrame loop with clamped delta (< 0.1s)
```

## 2. Scroll Choreography & Shader Morphing

```mermaid
sequenceDiagram
    participant Visitor
    participant GSAP as GSAP ScrollTrigger
    participant Store as Zustand Store
    participant Rig as LaptopRig + TSL Uniforms
    participant Particles as AirflowParticles

    Visitor->>GSAP: Scrolls down page
    GSAP->>Store: Update chapter progress (hero, mask, strip, thermal)
    Rig->>Store: Read scrollProgress and thermalBlend without React re-render
    Rig->>Rig: Interpolate lid hinge angle (0 deg -> 108 deg) and camera orbit
    Rig->>Rig: Update TSL uniform uXrayMix and uThermalMix
    Note over Rig: Chassis morphs smoothly from Brushed Aluminum -> X-Ray -> Thermal Heatmap
    Particles->>Store: Read thermalLoad (0.0 -> 1.0)
    Particles->>Particles: Update emission rate and velocity in seconds delta
```

## 3. Interactive Thermal Slider, Finish Switch & Web Audio

```mermaid
sequenceDiagram
    participant Visitor
    participant HUD as Section Controls
    participant Store as Zustand Store
    participant Audio as WebAudio Synth
    participant Stage as TSL Materials

    Visitor->>HUD: Selects "Sky Aluminum" finish swatch
    HUD->>Store: setFinish("sky")
    HUD->>Audio: playSnapTone() (if soundEnabled === true)
    Store-->>Stage: Smoothly lerp PBR baseColor uniform toward #C8D8E6
    Visitor->>HUD: Drags Workload Slider to 92%
    HUD->>Store: setThermalLoad(0.92)
    Store-->>Stage: Increase TSL thermal hotspot glow + cooling particle speed
```
