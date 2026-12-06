export type FinishId = 'silver' | 'starlight' | 'space-gray' | 'sky';

export interface FinishOption {
  readonly id: FinishId;
  readonly label: string;
  readonly tagline: string;
  readonly hex: string;
  readonly swatchHex: string;
  readonly borderHex: string;
  readonly metalness: number;
  readonly roughness: number;
  readonly envTintHex: string;
}

export interface SpecOption {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly priceDeltaUsd: number;
}

export interface ChapterCameraTarget {
  readonly id: string;
  readonly camPos: readonly [number, number, number];
  readonly lookAt: readonly [number, number, number];
  readonly fov: number;
  readonly rigPos: readonly [number, number, number];
  readonly rigYaw: number;
  readonly rigPitch: number;
  readonly rigRoll: number;
  readonly lidAngleDeg: number;
  readonly xrayMix: number;
  readonly thermalMix: number;
}

export interface CuratedMediaAsset {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly url: string;
  readonly alt: string;
}

export const STUDIO_HDRI_URL =
  'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_08_1k.hdr';

export const FINISH_OPTIONS: readonly FinishOption[] = [
  {
    id: 'silver',
    label: 'Silver',
    tagline: 'Pure anodized aerospace aluminum.',
    hex: '#d8dce2',
    swatchHex: '#e3e6ea',
    borderHex: '#b8bec7',
    metalness: 0.92,
    roughness: 0.22,
    envTintHex: '#ffffff',
  },
  {
    id: 'starlight',
    label: 'Starlight',
    tagline: 'Warm champagne titanium reflection.',
    hex: '#e4ddd1',
    swatchHex: '#efe8da',
    borderHex: '#c9beaa',
    metalness: 0.9,
    roughness: 0.23,
    envTintHex: '#fff4e0',
  },
  {
    id: 'space-gray',
    label: 'Space Gray',
    tagline: 'Precision bead-blasted graphite alloy.',
    hex: '#6d727c',
    swatchHex: '#747a84',
    borderHex: '#4f545c',
    metalness: 0.91,
    roughness: 0.25,
    envTintHex: '#dfe6f0',
  },
  {
    id: 'sky',
    label: 'Sky Aluminum',
    tagline: 'Cool iridescent glacier mist.',
    hex: '#bfd4e6',
    swatchHex: '#cfe0ee',
    borderHex: '#92b0c9',
    metalness: 0.9,
    roughness: 0.21,
    envTintHex: '#e5f2ff',
  },
];

export const SIZE_OPTIONS: readonly SpecOption[] = [
  { id: '13-inch', label: '13.6-inch', detail: '11.3 mm thin · 1.24 kg', priceDeltaUsd: 0 },
  { id: '15-inch', label: '15.3-inch', detail: '11.5 mm thin · 1.51 kg', priceDeltaUsd: 200 },
];

export const MEMORY_OPTIONS: readonly SpecOption[] = [
  { id: '16gb', label: '16GB Unified', detail: '120GB/s memory bandwidth', priceDeltaUsd: 0 },
  { id: '24gb', label: '24GB Unified', detail: 'Smooth multi-model inference', priceDeltaUsd: 200 },
  { id: '32gb', label: '32GB Unified', detail: 'ProRAW & 3D scene workflows', priceDeltaUsd: 400 },
  { id: '64gb', label: '64GB Unified', detail: 'Local LLM & studio grade', priceDeltaUsd: 800 },
];

export const STORAGE_OPTIONS: readonly SpecOption[] = [
  { id: '512gb', label: '512GB SSD', detail: 'Up to 6.8 GB/s read', priceDeltaUsd: 0 },
  { id: '1tb', label: '1TB SSD', detail: 'High-speed PCIe array', priceDeltaUsd: 200 },
  { id: '2tb', label: '2TB SSD', detail: '4K & spatial asset archive', priceDeltaUsd: 600 },
  { id: '4tb', label: '4TB SSD', detail: 'Workstation capacity', priceDeltaUsd: 1200 },
];

export const BASE_PRICE_USD = 1199;

export const CURATED_PHOTOS: readonly CuratedMediaAsset[] = [
  {
    id: 'studio-white',
    title: 'Liquid Retina XDR',
    subtitle: '1,600 nits peak studio luminance with zero backlight bloom.',
    url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1600&q=85',
    alt: 'Silver aluminum laptop on crisp white studio desk',
  },
  {
    id: 'minimal-desk',
    title: '11.3 mm Precision Unibody',
    subtitle: 'CNC-milled from 100% recycled aluminum with 0.02 mm tolerances.',
    url: 'https://images.unsplash.com/photo-1620312841970-bbcbdbcd5cb3?auto=format&fit=crop&w=1600&q=85',
    alt: 'Minimalist modern aluminum laptop workspace',
  },
  {
    id: 'creator-flow',
    title: 'All-Day Studio Endurance',
    subtitle: '22 hours of continuous creative compute on one charge.',
    url: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1600&q=85',
    alt: 'Creator working on thin aluminum laptop',
  },
  {
    id: 'silicon-core',
    title: 'M4 Neural Architecture',
    subtitle: '12-core CPU, 16-core GPU, and 38 TOPS Neural Engine.',
    url: 'https://images.unsplash.com/photo-1587845323226-bad89242c735?auto=format&fit=crop&w=1600&q=85',
    alt: 'Precision dark architectural geometry texture',
  },
];

export const HORIZONTAL_SPEC_CARDS = [
  {
    metric: '11.3 mm',
    label: 'Unibody Profile',
    detail: 'Thinner than a standard fountain pen, engineered without structural flex.',
    photoUrl: CURATED_PHOTOS[1].url,
    photoAlt: CURATED_PHOTOS[1].alt,
  },
  {
    metric: '2× TB5',
    label: '120 Gbps I/O',
    detail: 'Dual Thunderbolt 5 ports plus MagSafe 4 magnetic quick-release power.',
    photoUrl: CURATED_PHOTOS[2].url,
    photoAlt: CURATED_PHOTOS[2].alt,
  },
  {
    metric: '1,600 nits',
    label: 'Nano-Texture Glass',
    detail: 'Micro-etched optical finish scatters harsh studio glare without contrast loss.',
    photoUrl: CURATED_PHOTOS[0].url,
    photoAlt: CURATED_PHOTOS[0].alt,
  },
  {
    metric: '38 TOPS',
    label: 'Neural Fabric',
    detail: 'On-device AI acceleration with unified low-latency GPU memory access.',
    photoUrl: CURATED_PHOTOS[3].url,
    photoAlt: CURATED_PHOTOS[3].alt,
  },
] as const;

export const CHAPTER_TARGETS: Record<string, ChapterCameraTarget> = {
  hero: {
    id: 'hero',
    camPos: [0.0, 1.45, 5.65],
    lookAt: [0.0, 0.15, 0.0],
    fov: 29,
    rigPos: [0.0, -0.42, 0.0],
    rigYaw: -0.45,
    rigPitch: 0.06,
    rigRoll: 0.0,
    lidAngleDeg: 106,
    xrayMix: 0.0,
    thermalMix: 0.0,
  },
  display: {
    id: 'display',
    camPos: [0.0, 1.2, 4.8],
    lookAt: [0.4, 0.45, 0.0],
    fov: 28,
    rigPos: [1.55, -0.1, -0.4],
    rigYaw: -0.72,
    rigPitch: 0.04,
    rigRoll: 0.0,
    lidAngleDeg: 108,
    xrayMix: 0.0,
    thermalMix: 0.0,
  },
  strip: {
    id: 'strip',
    camPos: [0.2, 0.55, 4.65],
    lookAt: [0.0, 0.25, 0.0],
    fov: 26,
    rigPos: [0.0, 0.15, 0.0],
    rigYaw: -1.32,
    rigPitch: 0.04,
    rigRoll: 0.02,
    lidAngleDeg: 94,
    xrayMix: 0.0,
    thermalMix: 0.0,
  },
  thermal: {
    id: 'thermal',
    camPos: [0.0, 2.75, 4.85],
    lookAt: [-0.35, 0.12, 0.0],
    fov: 29,
    rigPos: [0.85, 0.05, 0.0],
    rigYaw: 0.28,
    rigPitch: 0.18,
    rigRoll: 0.0,
    lidAngleDeg: 112,
    xrayMix: 0.82,
    thermalMix: 0.94,
  },
  finish: {
    id: 'finish',
    camPos: [0.0, 1.45, 4.55],
    lookAt: [0.12, 0.35, 0.0],
    fov: 28,
    rigPos: [0.82, 0.0, 0.0],
    rigYaw: -0.58,
    rigPitch: 0.05,
    rigRoll: 0.0,
    lidAngleDeg: 105,
    xrayMix: 0.0,
    thermalMix: 0.0,
  },
  configurator: {
    id: 'configurator',
    camPos: [0.0, 1.5, 5.8],
    lookAt: [0.0, 0.35, 0.0],
    fov: 28,
    rigPos: [0.0, 0.25, -0.35],
    rigYaw: 0.25,
    rigPitch: 0.04,
    rigRoll: 0.0,
    lidAngleDeg: 102,
    xrayMix: 0.0,
    thermalMix: 0.0,
  },
};
