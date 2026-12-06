import * as THREE from 'three/webgpu';
import {
  abs,
  clamp,
  color,
  cos,
  dot,
  float,
  fract,
  length,
  max,
  mix,
  normalView,
  positionLocal,
  pow,
  sin,
  smoothstep,
  time,
  uv,
  vec2,
  vec3,
} from 'three/tsl';

export interface ChassisShaderController {
  readonly material: THREE.MeshPhysicalNodeMaterial;
  readonly uBaseColor: ReturnType<typeof uniformColor>;
  readonly uMetalness: ReturnType<typeof uniformFloat>;
  readonly uRoughness: ReturnType<typeof uniformFloat>;
  readonly uXrayMix: ReturnType<typeof uniformFloat>;
  readonly uThermalMix: ReturnType<typeof uniformFloat>;
  readonly uThermalLoad: ReturnType<typeof uniformFloat>;
}

export interface DisplayShaderController {
  readonly material: THREE.MeshStandardNodeMaterial;
  readonly uBrightness: ReturnType<typeof uniformFloat>;
  readonly uThermalLoad: ReturnType<typeof uniformFloat>;
  readonly uAccentTint: ReturnType<typeof uniformColor>;
}

export interface SiliconShaderController {
  readonly material: THREE.MeshStandardNodeMaterial;
  readonly uThermalLoad: ReturnType<typeof uniformFloat>;
}

import { uniform } from 'three/tsl';

function uniformFloat(initial: number) {
  return uniform(initial);
}

function uniformColor(hex: string) {
  return uniform(new THREE.Color(hex));
}

/**
 * Creates the TSL node material for the anodized aluminum chassis and lid.
 * Supports smooth real-time morphing between Studio Aluminum, CAD X-Ray, and Thermal Heatmap.
 */
export function createChassisNodeMaterial(): ChassisShaderController {
  const uBaseColor = uniformColor('#d8dce2');
  const uMetalness = uniformFloat(0.92);
  const uRoughness = uniformFloat(0.22);
  const uXrayMix = uniformFloat(0.0);
  const uThermalMix = uniformFloat(0.0);
  const uThermalLoad = uniformFloat(0.34);

  const material = new THREE.MeshPhysicalNodeMaterial({
    transparent: false,
    depthWrite: true,
    side: THREE.FrontSide,
  });

  // Subtle brushed aluminum micro-grain along X axis
  const brushGrain = sin(positionLocal.x.mul(160.0))
    .mul(0.5)
    .add(0.5)
    .mul(0.028);

  // View-space Fresnel rim for CAD X-Ray edges
  const viewDot = abs(dot(normalView, vec3(0.0, 0.0, 1.0)));
  const fresnel = pow(float(1.0).sub(clamp(viewDot, 0.0, 1.0)), 2.4);

  // Precision CAD grid lines in local XZ coordinates
  const gridX = abs(fract(positionLocal.x.mul(6.0)).sub(0.5));
  const gridZ = abs(fract(positionLocal.z.mul(6.0)).sub(0.5));
  const gridLine = float(1.0).sub(
    smoothstep(0.0, 0.035, gridX.min(gridZ))
  );

  const xrayColor = mix(
    color('#0284c7'),
    color('#7dd3fc'),
    clamp(fresnel.add(gridLine.mul(0.55)), 0.0, 1.0)
  );

  // Thermal heatmap radiating from M4 silicon die center at (0, -0.25)
  const dieDist = length(
    vec2(positionLocal.x, positionLocal.z.add(0.22))
  );
  const heatRadius = float(0.45).add(uThermalLoad.mul(0.95));
  const heatIntensity = clamp(
    float(1.0)
      .sub(smoothstep(0.05, heatRadius, dieDist))
      .mul(float(0.35).add(uThermalLoad.mul(0.85))),
    0.0,
    1.0
  );

  const coolThermal = color('#1d4ed8');
  const midThermal = color('#06b6d4');
  const warmThermal = color('#f59e0b');
  const hotThermal = color('#ef4444');

  const thermalBand1 = mix(coolThermal, midThermal, smoothstep(0.0, 0.35, heatIntensity));
  const thermalBand2 = mix(thermalBand1, warmThermal, smoothstep(0.35, 0.7, heatIntensity));
  const thermalColor = mix(thermalBand2, hotThermal, smoothstep(0.7, 1.0, heatIntensity));

  const combinedSurface = mix(
    uBaseColor,
    mix(xrayColor, thermalColor, uThermalMix),
    max(uXrayMix, uThermalMix.mul(0.65))
  );

  material.colorNode = combinedSurface;
  material.metalnessNode = mix(uMetalness, float(0.15), uXrayMix);
  material.roughnessNode = clamp(
    mix(uRoughness.add(brushGrain), float(0.42), uXrayMix),
    0.08,
    0.95
  );
  material.clearcoatNode = mix(float(0.28), float(0.0), uXrayMix);
  material.clearcoatRoughnessNode = float(0.18);

  const xrayGlow = xrayColor.mul(fresnel.mul(1.4).add(gridLine.mul(0.55)));
  const thermalGlow = thermalColor.mul(heatIntensity.mul(1.85));
  material.emissiveNode = xrayGlow
    .mul(uXrayMix)
    .add(thermalGlow.mul(uThermalMix));

  material.opacityNode = mix(
    float(1.0),
    clamp(float(0.14).add(fresnel.mul(0.76)).add(gridLine.mul(0.28)), 0.12, 0.96),
    uXrayMix
  );

  return {
    material,
    uBaseColor,
    uMetalness,
    uRoughness,
    uXrayMix,
    uThermalMix,
    uThermalLoad,
  };
}

/**
 * Creates the live TSL Liquid Retina XDR display shader (zero video textures).
 * Renders fluid silk-wave light fields that wake smoothly as the lid opens.
 */
export function createDisplayNodeMaterial(): DisplayShaderController {
  const uBrightness = uniformFloat(1.0);
  const uThermalLoad = uniformFloat(0.34);
  const uAccentTint = uniformColor('#38bdf8');

  const material = new THREE.MeshStandardNodeMaterial({
    roughness: 0.08,
    metalness: 0.05,
  });

  const p = uv();
  const t = time.mul(0.65);

  // Flowing multi-frequency silk waves
  const wave1 = sin(p.x.mul(5.2).add(t).add(cos(p.y.mul(3.4).sub(t.mul(0.6))))).mul(0.5).add(0.5);
  const wave2 = cos(p.y.mul(6.4).sub(t.mul(0.85)).add(sin(p.x.mul(4.1).add(t.mul(0.5))))).mul(0.5).add(0.5);
  const ribbon = smoothstep(0.22, 0.78, wave1.mul(0.55).add(wave2.mul(0.45)));

  const pearlWhite = color('#f8fafc');
  const skyBlue = uAccentTint;
  const cobalt = color('#2563eb');
  const thermalPulse = color('#ff5b1a');

  const coolPalette = mix(cobalt, skyBlue, wave1);
  const dynamicAccent = mix(coolPalette, thermalPulse, uThermalLoad.mul(0.45));
  const studioScreen = mix(dynamicAccent, pearlWhite, ribbon.mul(0.82));

  // Soft radial studio vignette inside bezel
  const centerDist = length(p.sub(vec2(0.5, 0.5)));
  const vignette = float(1.0).sub(smoothstep(0.32, 0.78, centerDist).mul(0.28));

  const litColor = studioScreen.mul(vignette).mul(uBrightness);

  material.colorNode = litColor.mul(0.25);
  material.emissiveNode = litColor.mul(1.18);

  return {
    material,
    uBrightness,
    uThermalLoad,
    uAccentTint,
  };
}

/**
 * Creates the internal M4 silicon die + copper vapor chamber TSL material.
 */
export function createSiliconDieMaterial(): SiliconShaderController {
  const uThermalLoad = uniformFloat(0.34);

  const material = new THREE.MeshStandardNodeMaterial({
    metalness: 0.85,
    roughness: 0.24,
  });

  const p = uv();
  const traceX = smoothstep(0.04, 0.0, abs(fract(p.x.mul(12.0)).sub(0.5)));
  const traceY = smoothstep(0.04, 0.0, abs(fract(p.y.mul(12.0)).sub(0.5)));
  const traces = max(traceX, traceY);

  const pulse = sin(time.mul(3.2).sub(length(p.sub(vec2(0.5))).mul(10.0)))
    .mul(0.5)
    .add(0.5);

  const coolCore = color('#0071e3');
  const hotCore = color('#ff5b1a');
  const coreGlow = mix(coolCore, hotCore, uThermalLoad);

  material.colorNode = color('#1e2430');
  material.emissiveNode = coreGlow
    .mul(traces.mul(0.75).add(0.25))
    .mul(float(0.5).add(uThermalLoad.mul(1.5)).add(pulse.mul(0.25)));

  return {
    material,
    uThermalLoad,
  };
}
