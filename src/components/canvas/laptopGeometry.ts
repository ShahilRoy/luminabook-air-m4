import * as THREE from 'three/webgpu';
import {
  createChassisNodeMaterial,
  createDisplayNodeMaterial,
  createSiliconDieMaterial,
  type ChassisShaderController,
  type DisplayShaderController,
  type SiliconShaderController,
} from './tslShaders';
import {
  createKeyboardDeckTexture,
  createStudioFloorTexture,
} from './studioTextures';
import type { FinishOption } from '@/constants/productData';

export interface LaptopRigHandle {
  readonly root: THREE.Group;
  readonly laptopGroup: THREE.Group;
  readonly lidPivot: THREE.Group;
  readonly ventWorldLeft: THREE.Object3D;
  readonly ventWorldRight: THREE.Object3D;
  readonly chassisShader: ChassisShaderController;
  readonly displayShader: DisplayShaderController;
  readonly siliconShader: SiliconShaderController;
  readonly applyFinish: (finish: FinishOption, dt: number) => void;
  readonly setXrayAndThermal: (xrayMix: number, thermalMix: number, thermalLoad: number) => void;
  readonly setLidAngleDeg: (deg: number) => void;
  readonly dispose: () => void;
}

/**
 * Builds a rounded rectangle THREE.Shape centered at (0, 0).
 */
function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

const SCRATCH_TARGET_COLOR = new THREE.Color();

/**
 * Constructs the procedural articulated 3D LuminaBook Air M4 hardware rig.
 */
export function buildLaptopRig(): LaptopRigHandle {
  const root = new THREE.Group();
  const laptopGroup = new THREE.Group();
  root.add(laptopGroup);

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposableTextures.push(t);
    return t;
  };

  // Shaders
  const chassisShader = createChassisNodeMaterial();
  const displayShader = createDisplayNodeMaterial();
  const siliconShader = createSiliconDieMaterial();
  trackMat(chassisShader.material);
  trackMat(displayShader.material);
  trackMat(siliconShader.material);

  // Studio Measured Floor Mat + Contact Shadow
  const floorTex = trackTex(createStudioFloorTexture(1024, 8));
  const floorGeo = trackGeo(new THREE.PlaneGeometry(8, 8));
  const floorMat = trackMat(
    new THREE.MeshStandardNodeMaterial({
      map: floorTex,
      roughness: 0.92,
      metalness: 0.02,
      transparent: true,
      opacity: 0.92,
    })
  );
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.02;
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // Soft studio contact shadow plane directly under chassis
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(128, 128, 22, 128, 128, 124);
    grad.addColorStop(0, 'rgba(17, 19, 23, 0.36)');
    grad.addColorStop(0.55, 'rgba(17, 19, 23, 0.14)');
    grad.addColorStop(1, 'rgba(17, 19, 23, 0.0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 256, 256);
  }
  const shadowTex = trackTex(new THREE.CanvasTexture(shadowCanvas));
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(3.75, 2.85));
  const shadowMat = trackMat(
    new THREE.MeshBasicNodeMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    })
  );
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = -0.012;
  root.add(contactShadow);

  // Dimensions (in scene units: 1 unit ≈ 10.6 cm)
  const chassisW = 2.86;
  const chassisD = 1.98;
  const chassisH = 0.072;

  // 1. Bottom Unibody Base
  const baseShape = createRoundedRectShape(chassisW, chassisD, 0.11);
  const baseGeo = trackGeo(
    new THREE.ExtrudeGeometry(baseShape, {
      depth: chassisH,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 4,
      curveSegments: 16,
    })
  );
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.translate(0, chassisH + 0.014, 0);

  const baseMesh = new THREE.Mesh(baseGeo, chassisShader.material);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  laptopGroup.add(baseMesh);

  // Rubber Feet (4 corners)
  const footGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.07, 0.012, 20));
  const footMat = trackMat(
    new THREE.MeshStandardNodeMaterial({ color: '#1b1e24', roughness: 0.85, metalness: 0.05 })
  );
  const footOffsets: readonly [number, number][] = [
    [-1.18, -0.78],
    [1.18, -0.78],
    [-1.18, 0.78],
    [1.18, 0.78],
  ];
  footOffsets.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(fx, -0.004, fz);
    laptopGroup.add(foot);
  });

  // 2. Keyboard Deck & Keycaps
  const kbTex = trackTex(createKeyboardDeckTexture());
  const kbWellGeo = trackGeo(new THREE.BoxGeometry(2.38, 0.012, 0.92));
  const kbWellMat = trackMat(
    new THREE.MeshStandardNodeMaterial({
      map: kbTex,
      roughness: 0.52,
      metalness: 0.12,
    })
  );
  const kbWell = new THREE.Mesh(kbWellGeo, kbWellMat);
  kbWell.position.set(0, chassisH + 0.025, -0.22);
  laptopGroup.add(kbWell);

  // 3. Glass Force Touch Trackpad
  const tpShape = createRoundedRectShape(1.06, 0.66, 0.045);
  const tpGeo = trackGeo(
    new THREE.ExtrudeGeometry(tpShape, {
      depth: 0.006,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2,
    })
  );
  tpGeo.rotateX(Math.PI / 2);
  const tpMat = trackMat(
    new THREE.MeshPhysicalNodeMaterial({
      color: '#cfd5de',
      roughness: 0.12,
      metalness: 0.32,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    })
  );
  const trackpad = new THREE.Mesh(tpGeo, tpMat);
  trackpad.position.set(0, chassisH + 0.029, 0.59);
  laptopGroup.add(trackpad);

  // 4. Side Ports (MagSafe + Thunderbolt 5 + Audio Jack)
  const portDarkMat = trackMat(
    new THREE.MeshStandardNodeMaterial({ color: '#101216', roughness: 0.4, metalness: 0.7 })
  );
  const portRimMat = trackMat(
    new THREE.MeshStandardNodeMaterial({ color: '#9aa2ae', roughness: 0.25, metalness: 0.9 })
  );
  const magsafeLedMat = trackMat(
    new THREE.MeshStandardNodeMaterial({
      color: '#10b981',
      emissive: '#10b981',
      emissiveIntensity: 1.4,
    })
  );

  // Left edge ports (X = -chassisW / 2 - 0.012)
  const leftX = -chassisW / 2 - 0.011;
  const tbPortGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.022, 0.092));
  [-0.36, -0.21].forEach((pz) => {
    const port = new THREE.Mesh(tbPortGeo, portDarkMat);
    port.position.set(leftX, 0.048, pz);
    laptopGroup.add(port);
  });

  // MagSafe 4 port
  const magGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.024, 0.145));
  const magPort = new THREE.Mesh(magGeo, portRimMat);
  magPort.position.set(leftX, 0.048, -0.56);
  laptopGroup.add(magPort);

  const ledGeo = trackGeo(new THREE.SphereGeometry(0.007, 10, 10));
  const magLed = new THREE.Mesh(ledGeo, magsafeLedMat);
  magLed.position.set(leftX - 0.004, 0.048, -0.61);
  laptopGroup.add(magLed);

  // Right edge Thunderbolt + Audio jack
  const rightX = chassisW / 2 + 0.011;
  const rightTb = new THREE.Mesh(tbPortGeo, portDarkMat);
  rightTb.position.set(rightX, 0.048, -0.34);
  laptopGroup.add(rightTb);

  const jackGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 16));
  jackGeo.rotateZ(Math.PI / 2);
  const audioJack = new THREE.Mesh(jackGeo, portDarkMat);
  audioJack.position.set(rightX, 0.048, -0.18);
  laptopGroup.add(audioJack);

  // 5. Internal M4 Silicon Architecture (revealed in Chapter 4 X-Ray & Thermal mode)
  const internalGroup = new THREE.Group();
  internalGroup.position.set(0, 0.036, 0);
  laptopGroup.add(internalGroup);

  const pcbGeo = trackGeo(new THREE.BoxGeometry(2.15, 0.014, 0.72));
  const pcbMat = trackMat(
    new THREE.MeshStandardNodeMaterial({ color: '#141820', roughness: 0.45, metalness: 0.35 })
  );
  const pcb = new THREE.Mesh(pcbGeo, pcbMat);
  pcb.position.set(0, 0.0, -0.35);
  internalGroup.add(pcb);

  // Center M4 Silicon Die Package
  const dieGeo = trackGeo(new THREE.BoxGeometry(0.38, 0.022, 0.38));
  const dieMesh = new THREE.Mesh(dieGeo, siliconShader.material);
  dieMesh.position.set(0, 0.014, -0.32);
  internalGroup.add(dieMesh);

  // Copper Vapor Heat Pipes
  const copperMat = trackMat(
    new THREE.MeshStandardNodeMaterial({ color: '#cf7c44', roughness: 0.22, metalness: 0.94 })
  );
  const pipeGeo = trackGeo(new THREE.BoxGeometry(1.56, 0.014, 0.075));
  const pipe = new THREE.Mesh(pipeGeo, copperMat);
  pipe.position.set(0, 0.012, -0.56);
  internalGroup.add(pipe);

  // Dual Unified Battery Modules
  const battGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.018, 0.68));
  const battMat = trackMat(
    new THREE.MeshStandardNodeMaterial({ color: '#212631', roughness: 0.55, metalness: 0.22 })
  );
  [-0.82, 0.0, 0.82].forEach((bx) => {
    const cell = new THREE.Mesh(battGeo, battMat);
    cell.position.set(bx, 0.002, 0.45);
    internalGroup.add(cell);
  });

  // Rear cooling exhaust anchor nodes for three.quarks airflow emitters
  const ventWorldLeft = new THREE.Object3D();
  ventWorldLeft.position.set(-0.55, 0.06, -0.98);
  laptopGroup.add(ventWorldLeft);

  const ventWorldRight = new THREE.Object3D();
  ventWorldRight.position.set(0.55, 0.06, -0.98);
  laptopGroup.add(ventWorldRight);

  // 6. Articulated Hinge & Display Lid Pivot
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, chassisH + 0.012, -chassisD / 2 + 0.03);
  laptopGroup.add(lidPivot);

  const hingeGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 1.92, 20));
  hingeGeo.rotateZ(Math.PI / 2);
  const hingeMat = trackMat(
    new THREE.MeshStandardNodeMaterial({ color: '#1b1e25', roughness: 0.35, metalness: 0.8 })
  );
  const hingeBarrel = new THREE.Mesh(hingeGeo, hingeMat);
  lidPivot.add(hingeBarrel);

  // Lid aluminum backing shell (extends +Y along lid plane when open at 90 deg)
  const lidShape = createRoundedRectShape(chassisW, chassisD, 0.11);
  const lidGeo = trackGeo(
    new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 4,
      curveSegments: 16,
    })
  );
  // Shift lid so hinge sits along bottom edge of lid
  lidGeo.translate(0, chassisD / 2, -0.032);
  const lidShell = new THREE.Mesh(lidGeo, chassisShader.material);
  lidShell.castShadow = true;
  lidPivot.add(lidShell);

  // Glossy dark emblem on lid outer back
  const emblemGeo = trackGeo(new THREE.CircleGeometry(0.145, 32));
  const emblemMat = trackMat(
    new THREE.MeshPhysicalNodeMaterial({
      color: '#1e222a',
      metalness: 0.96,
      roughness: 0.08,
      clearcoat: 1.0,
    })
  );
  const emblem = new THREE.Mesh(emblemGeo, emblemMat);
  emblem.rotation.y = Math.PI;
  emblem.position.set(0, chassisD * 0.52, -0.044);
  lidPivot.add(emblem);

  // Black Bezel Frame
  const bezelShape = createRoundedRectShape(chassisW - 0.06, chassisD - 0.06, 0.085);
  const bezelGeo = trackGeo(new THREE.ShapeGeometry(bezelShape, 12));
  const bezelMat = trackMat(
    new THREE.MeshPhysicalNodeMaterial({
      color: '#0b0d11',
      roughness: 0.1,
      metalness: 0.05,
      clearcoat: 0.9,
    })
  );
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.set(0, chassisD / 2, 0.012);
  lidPivot.add(bezelMesh);

  // Live TSL Liquid Retina XDR Screen Plane
  const screenShape = createRoundedRectShape(chassisW - 0.18, chassisD - 0.19, 0.055);
  const screenGeo = trackGeo(new THREE.ShapeGeometry(screenShape, 12));
  const screenMesh = new THREE.Mesh(screenGeo, displayShader.material);
  screenMesh.position.set(0, chassisD / 2 + 0.01, 0.015);
  lidPivot.add(screenMesh);

  // Camera Notch & Studio Indicator Dot
  const notchGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.055, 0.004));
  const notchMesh = new THREE.Mesh(notchGeo, bezelMat);
  notchMesh.position.set(0, chassisD - 0.095, 0.017);
  lidPivot.add(notchMesh);

  const camLedGeo = trackGeo(new THREE.CircleGeometry(0.008, 12));
  const camLed = new THREE.Mesh(camLedGeo, magsafeLedMat);
  camLed.position.set(0.025, chassisD - 0.095, 0.02);
  lidPivot.add(camLed);

  // Initial closed state (lid folded flat onto base: +90 deg forward)
  lidPivot.rotation.x = Math.PI / 2;

  const applyFinish = (finish: FinishOption, dt: number) => {
    SCRATCH_TARGET_COLOR.set(finish.hex);
    const alpha = 1 - Math.exp(-7.5 * dt);
    chassisShader.uBaseColor.value.lerp(SCRATCH_TARGET_COLOR, alpha);
    chassisShader.uMetalness.value = THREE.MathUtils.damp(
      chassisShader.uMetalness.value,
      finish.metalness,
      7.5,
      dt
    );
    chassisShader.uRoughness.value = THREE.MathUtils.damp(
      chassisShader.uRoughness.value,
      finish.roughness,
      7.5,
      dt
    );
    SCRATCH_TARGET_COLOR.set(finish.envTintHex);
    displayShader.uAccentTint.value.lerp(SCRATCH_TARGET_COLOR, alpha * 0.5);
  };

  const setXrayAndThermal = (xrayMix: number, thermalMix: number, thermalLoad: number) => {
    chassisShader.uXrayMix.value = xrayMix;
    chassisShader.uThermalMix.value = thermalMix;
    chassisShader.uThermalLoad.value = thermalLoad;
    displayShader.uThermalLoad.value = thermalLoad;
    siliconShader.uThermalLoad.value = thermalLoad;

    const needsAlpha = xrayMix > 0.02;
    if (chassisShader.material.transparent !== needsAlpha) {
      chassisShader.material.transparent = needsAlpha;
      chassisShader.material.depthWrite = !needsAlpha;
      chassisShader.material.needsUpdate = true;
    }

    // Make keyboard deck & trackpad translucent in X-Ray mode so M4 silicon & copper pipes shine through
    const deckAlpha = 1.0 - xrayMix * 0.84;
    if (kbWellMat.transparent !== needsAlpha || tpMat.transparent !== needsAlpha) {
      kbWellMat.transparent = needsAlpha;
      kbWellMat.depthWrite = !needsAlpha;
      kbWellMat.needsUpdate = true;
      tpMat.transparent = needsAlpha;
      tpMat.depthWrite = !needsAlpha;
      tpMat.needsUpdate = true;
    }
    kbWellMat.opacity = deckAlpha;
    tpMat.opacity = deckAlpha;
  };

  const setLidAngleDeg = (deg: number) => {
    // 0 deg = closed flat onto keyboard (rotation.x = +90 deg)
    // 90 deg = upright vertical (rotation.x = 0)
    // 108 deg = comfortable studio tilt back (rotation.x = -18 deg)
    const clamped = THREE.MathUtils.clamp(deg, 0, 125);
    lidPivot.rotation.x = THREE.MathUtils.degToRad(90 - clamped);
    displayShader.uBrightness.value = THREE.MathUtils.smoothstep(clamped, 8, 42);
  };

  const dispose = () => {
    disposableGeometries.forEach((g) => g.dispose());
    disposableMaterials.forEach((m) => m.dispose());
    disposableTextures.forEach((t) => t.dispose());
  };

  return {
    root,
    laptopGroup,
    lidPivot,
    ventWorldLeft,
    ventWorldRight,
    chassisShader,
    displayShader,
    siliconShader,
    applyFinish,
    setXrayAndThermal,
    setLidAngleDeg,
    dispose,
  };
}
