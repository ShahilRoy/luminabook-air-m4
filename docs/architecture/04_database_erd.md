# 04 — Client State & Data Schema (`LuminaBook Air M4`)

## Storage Strategy

This application is a **stateless client-first 3D showcase** with no backend SQL database. All hardware specifications, finishes, curated photography URLs, and configurator pricing live in typed TypeScript constants (`src/constants/productData.ts`), while runtime interactive state lives in **Zustand** (`src/store/useLuminaStore.ts`) with `localStorage` persistence for the user's laptop build.

## Entity & State Relationship Diagram

```mermaid
erDiagram
    LUMINA_STORE {
        string activeFinishId
        number scrollChapter
        number lidAngleRad
        number xrayMix
        number thermalMix
        number thermalLoad
        boolean soundEnabled
        string rendererBackend
    }

    FINISH_OPTION {
        string id PK
        string label
        string hexColor
        number metalness
        number roughness
        string envTintHex
    }

    CONFIGURATOR_BUILD {
        string sizeId
        string memoryId
        string storageId
        string finishId
        number totalPriceUsd
    }

    CURATED_MEDIA_ASSET {
        string id PK
        string section
        string sourceUrl
        string altText
    }

    LUMINA_STORE ||--|| FINISH_OPTION : "renders PBR finish"
    LUMINA_STORE ||--|| CONFIGURATOR_BUILD : "persists in localStorage"
    LUMINA_STORE ||--o{ CURATED_MEDIA_ASSET : "displays in mask & strip"
```

## Core TypeScript Interfaces (No `any`)

```ts
export type FinishId = 'silver' | 'starlight' | 'space-gray' | 'sky';

export interface FinishOption {
  readonly id: FinishId;
  readonly label: string;
  readonly hex: string;
  readonly swatchHex: string;
  readonly metalness: number;
  readonly roughness: number;
}

export interface SpecOption {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly priceDeltaUsd: number;
}

export interface ConfiguratorBuild {
  readonly sizeId: '13-inch' | '15-inch';
  readonly memoryId: '16gb' | '24gb' | '32gb' | '64gb';
  readonly storageId: '512gb' | '1tb' | '2tb' | '4tb';
}
```
