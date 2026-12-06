import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FinishId } from '@/constants/productData';

export type ChapterId =
  | 'hero'
  | 'display'
  | 'strip'
  | 'thermal'
  | 'finish'
  | 'configurator';

export type RendererBackendKind = 'initializing' | 'webgpu' | 'webgl2';

export interface CursorState {
  readonly mode: 'default' | 'link' | 'drag' | 'label';
  readonly label: string;
}

export interface LuminaState {
  activeFinishId: FinishId;
  activeChapter: ChapterId;
  heroLidProgress: number;
  shaderXrayOverride: number | null;
  thermalLoad: number;
  soundEnabled: boolean;
  rendererBackend: RendererBackendKind;
  sceneReady: boolean;
  loadProgress: number;
  sizeId: '13-inch' | '15-inch';
  memoryId: '16gb' | '24gb' | '32gb' | '64gb';
  storageId: '512gb' | '1tb' | '2tb' | '4tb';
  cursor: CursorState;

  setFinish: (id: FinishId) => void;
  setActiveChapter: (chapter: ChapterId) => void;
  setHeroLidProgress: (progress: number) => void;
  setShaderXrayOverride: (value: number | null) => void;
  setThermalLoad: (load: number) => void;
  toggleSound: () => void;
  setRendererBackend: (backend: RendererBackendKind) => void;
  setLoadProgress: (progress: number) => void;
  setSceneReady: (ready: boolean) => void;
  setSizeId: (sizeId: '13-inch' | '15-inch') => void;
  setMemoryId: (memoryId: '16gb' | '24gb' | '32gb' | '64gb') => void;
  setStorageId: (storageId: '512gb' | '1tb' | '2tb' | '4tb') => void;
  setCursor: (mode: CursorState['mode'], label?: string) => void;
}

export const useLuminaStore = create<LuminaState>()(
  persist(
    (set) => ({
      activeFinishId: 'silver',
      activeChapter: 'hero',
      heroLidProgress: 0,
      shaderXrayOverride: null,
      thermalLoad: 0.34,
      soundEnabled: false,
      rendererBackend: 'initializing',
      sceneReady: false,
      loadProgress: 0,
      sizeId: '13-inch',
      memoryId: '24gb',
      storageId: '1tb',
      cursor: { mode: 'default', label: '' },

      setFinish: (activeFinishId) => set({ activeFinishId }),
      setActiveChapter: (activeChapter) => set({ activeChapter }),
      setHeroLidProgress: (heroLidProgress) => set({ heroLidProgress }),
      setShaderXrayOverride: (shaderXrayOverride) => set({ shaderXrayOverride }),
      setThermalLoad: (thermalLoad) =>
        set({ thermalLoad: Math.max(0, Math.min(1, thermalLoad)) }),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      setRendererBackend: (rendererBackend) => set({ rendererBackend }),
      setLoadProgress: (loadProgress) => set({ loadProgress }),
      setSceneReady: (sceneReady) => set({ sceneReady }),
      setSizeId: (sizeId) => set({ sizeId }),
      setMemoryId: (memoryId) => set({ memoryId }),
      setStorageId: (storageId) => set({ storageId }),
      setCursor: (mode, label = '') => set({ cursor: { mode, label } }),
    }),
    {
      name: 'luminabook-air-m4-build-v1',
      partialize: (state) => ({
        activeFinishId: state.activeFinishId,
        sizeId: state.sizeId,
        memoryId: state.memoryId,
        storageId: state.storageId,
      }),
    }
  )
);
