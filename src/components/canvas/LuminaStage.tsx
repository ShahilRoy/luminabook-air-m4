'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three/webgpu';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import {
  CHAPTER_TARGETS,
  FINISH_OPTIONS,
  STUDIO_HDRI_URL,
} from '@/constants/productData';
import { useLuminaStore } from '@/store/useLuminaStore';
import { buildLaptopRig, type LaptopRigHandle } from './laptopGeometry';
import { createAirflowParticles, type AirflowSystemHandle } from './airflowParticles';

const MAX_DPR = 1.75;
const DELTA_CLAMP_SECONDS = 0.08;

const SCRATCH_CAM_POS = new THREE.Vector3();
const SCRATCH_LOOK_AT = new THREE.Vector3();
const SCRATCH_RIG_POS = new THREE.Vector3();

/**
 * Persistent full-viewport WebGPU stage (with automatic WebGL2 fallback).
 * Reads scroll chapter targets, finish swatches, and thermal simulation load from Zustand.
 */
export function LuminaStage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGPURenderer | null = null;
    let rig: LaptopRigHandle | null = null;
    let airflow: AirflowSystemHandle | null = null;
    let envTexture: THREE.Texture | null = null;

    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const currentLookAt = new THREE.Vector3(0, 0.35, 0);
    let currentLidAngle = 10;
    let currentXray = 0;
    let currentThermal = 0;

    const setLoadProgress = useLuminaStore.getState().setLoadProgress;
    const setSceneReady = useLuminaStore.getState().setSceneReady;
    const setRendererBackend = useLuminaStore.getState().setRendererBackend;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(
      30,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      60
    );
    camera.position.set(0, 1.35, 5.2);

    // Studio key, fill, and rim lighting (Silver Studio Light aesthetic)
    const ambient = new THREE.AmbientLight('#ffffff', 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.1);
    keyLight.position.set(3.5, 6.2, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#dbeafe', 1.25);
    rimLight.position.set(-4.2, 3.0, -3.6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#f8fafc', 0.85);
    fillLight.position.set(0, -1.8, 3.2);
    scene.add(fillLight);

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const handleResize = () => {
      if (!renderer || !container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      const mobileScale = w < 768 ? 1.35 : 1.0;
      camera.aspect = w / h;
      camera.position.z = Math.max(camera.position.z, 4.4 * mobileScale);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);

    const bootRenderer = async () => {
      setLoadProgress(0.25);

      const webgpuRenderer = new THREE.WebGPURenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      webgpuRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      webgpuRenderer.toneMappingExposure = 1.06;
      webgpuRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
      webgpuRenderer.setSize(
        container.clientWidth,
        Math.max(1, container.clientHeight),
        false
      );
      webgpuRenderer.domElement.style.width = '100%';
      webgpuRenderer.domElement.style.height = '100%';
      webgpuRenderer.domElement.style.display = 'block';

      await webgpuRenderer.init();
      if (disposed) {
        webgpuRenderer.dispose();
        return;
      }

      renderer = webgpuRenderer;
      container.innerHTML = '';
      container.appendChild(webgpuRenderer.domElement);
      setLoadProgress(0.58);

      const backendObj = webgpuRenderer.backend as {
        isWebGPUBackend?: boolean;
        device?: GPUDevice;
      };
      const isWebGPU = Boolean(backendObj?.isWebGPUBackend);
      setRendererBackend(isWebGPU ? 'webgpu' : 'webgl2');

      // Register WebGPU device.lost recovery handler
      if (isWebGPU && backendObj?.device) {
        void backendObj.device.lost.then((info) => {
          if (!disposed && info.reason === 'unknown') {
            setSceneReady(false);
            webgpuRenderer.dispose();
            void bootRenderer();
          }
        });
      }

      // Build procedural laptop + cooling particles
      rig = buildLaptopRig();
      scene.add(rig.root);
      airflow = createAirflowParticles(scene, rig.ventWorldLeft, rig.ventWorldRight);
      setLoadProgress(0.76);

      // Load verified Poly Haven Studio HDRI with safe procedural lighting fallback
      const hdrLoader = new HDRLoader();
      try {
        const hdrTex = await hdrLoader.loadAsync(STUDIO_HDRI_URL);
        if (!disposed) {
          hdrTex.mapping = THREE.EquirectangularReflectionMapping;
          scene.environment = hdrTex;
          scene.environmentIntensity = 0.85;
          envTexture = hdrTex;
        } else {
          hdrTex.dispose();
        }
      } catch {
        // Fallback studio directional lights remain active if CDN is offline
      }

      if (disposed) return;
      setLoadProgress(1.0);
      setSceneReady(true);

      let prevTime = performance.now();

      const animate = (now: number) => {
        if (disposed) return;
        rafId = window.requestAnimationFrame(animate);

        if (document.hidden) {
          prevTime = now;
          return;
        }

        const rawDt = (now - prevTime) / 1000;
        prevTime = now;
        const dt = Math.min(Math.max(rawDt, 0.001), DELTA_CLAMP_SECONDS);

        const state = useLuminaStore.getState();
        const target = CHAPTER_TARGETS[state.activeChapter] ?? CHAPTER_TARGETS.hero;
        const finish =
          FINISH_OPTIONS.find((f) => f.id === state.activeFinishId) ?? FINISH_OPTIONS[0];

        // Damped pointer parallax
        pointer.sx = THREE.MathUtils.damp(pointer.sx, pointer.x, 5.5, dt);
        pointer.sy = THREE.MathUtils.damp(pointer.sy, pointer.y, 5.5, dt);

        const isMobile = window.innerWidth < 768;
        const zBoost = isMobile ? 1.45 : 1.0;

        SCRATCH_CAM_POS.set(
          target.camPos[0] + pointer.sx * 0.24,
          target.camPos[1] + pointer.sy * 0.14,
          target.camPos[2] * zBoost
        );
        camera.position.lerp(SCRATCH_CAM_POS, 1 - Math.exp(-5.0 * dt));

        camera.fov = THREE.MathUtils.damp(camera.fov, target.fov, 5.0, dt);
        camera.updateProjectionMatrix();

        SCRATCH_LOOK_AT.set(target.lookAt[0], target.lookAt[1], target.lookAt[2]);
        currentLookAt.lerp(SCRATCH_LOOK_AT, 1 - Math.exp(-5.5 * dt));
        camera.lookAt(currentLookAt);

        if (rig) {
          SCRATCH_RIG_POS.set(target.rigPos[0], target.rigPos[1], target.rigPos[2]);
          rig.laptopGroup.position.lerp(SCRATCH_RIG_POS, 1 - Math.exp(-5.2 * dt));

          rig.laptopGroup.rotation.y = THREE.MathUtils.damp(
            rig.laptopGroup.rotation.y,
            target.rigYaw + pointer.sx * 0.12,
            5.0,
            dt
          );
          rig.laptopGroup.rotation.x = THREE.MathUtils.damp(
            rig.laptopGroup.rotation.x,
            target.rigPitch - pointer.sy * 0.05,
            5.0,
            dt
          );
          rig.laptopGroup.rotation.z = THREE.MathUtils.damp(
            rig.laptopGroup.rotation.z,
            target.rigRoll,
            5.0,
            dt
          );

          // Hero scroll lid angle interpolation (12 deg closed -> target lidAngleDeg)
          const targetLid =
            state.activeChapter === 'hero'
              ? THREE.MathUtils.lerp(12, target.lidAngleDeg, state.heroLidProgress)
              : target.lidAngleDeg;

          currentLidAngle = THREE.MathUtils.damp(currentLidAngle, targetLid, 6.2, dt);
          rig.setLidAngleDeg(currentLidAngle);

          const xrayGoal =
            state.shaderXrayOverride !== null ? state.shaderXrayOverride : target.xrayMix;
          const thermalGoal =
            state.activeChapter === 'thermal'
              ? Math.max(0.25, state.thermalLoad)
              : target.thermalMix;

          currentXray = THREE.MathUtils.damp(currentXray, xrayGoal, 5.5, dt);
          currentThermal = THREE.MathUtils.damp(currentThermal, thermalGoal, 5.5, dt);

          rig.applyFinish(finish, dt);
          rig.setXrayAndThermal(currentXray, currentThermal, state.thermalLoad);
        }

        if (airflow) {
          const showVentFlow = state.activeChapter === 'thermal' || currentThermal > 0.15;
          airflow.update(dt, state.thermalLoad, showVentFlow);
        }

        webgpuRenderer.render(scene, camera);
      };

      rafId = window.requestAnimationFrame(animate);
    };

    void bootRenderer();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', handleResize);
      airflow?.dispose();
      rig?.dispose();
      envTexture?.dispose();
      renderer?.dispose();
    };
  }, [setLoadProgress, setRendererBackend, setSceneReady]);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D LuminaBook Air M4 Showcase"
      className="pointer-events-none fixed inset-0 z-10 h-screen w-screen"
    />
  );
}
