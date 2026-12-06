import * as THREE from 'three/webgpu';
import {
  AlphaKey,
  BatchedRenderer,
  Bezier,
  ColorKey,
  ColorOverLife,
  ConeEmitter,
  ConstantValue,
  Gradient,
  IntervalValue,
  ParticleSystem,
  PiecewiseBezier,
  RenderMode,
  SizeOverLife,
} from 'three.quarks/webgpu';

export interface AirflowSystemHandle {
  readonly batchRenderer: BatchedRenderer;
  readonly update: (dtSeconds: number, thermalLoad: number, visible: boolean) => void;
  readonly dispose: () => void;
}

/**
 * Generates a soft radial alpha sprite texture for cooling airflow particles.
 */
function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/**
 * Creates a WebGPU-compatible batched particle system representing dual rear-vent cooling airflow.
 * Emission rate and particle velocity scale dynamically with the Thermal Simulator load (0..1).
 */
export function createAirflowParticles(
  scene: THREE.Scene,
  leftAnchor: THREE.Object3D,
  rightAnchor: THREE.Object3D
): AirflowSystemHandle {
  const batchRenderer = new BatchedRenderer();
  scene.add(batchRenderer);

  const spriteTex = createSoftParticleTexture();
  const particleMat = new THREE.MeshBasicMaterial({
    map: spriteTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const emissionRate = new ConstantValue(0);
  const startSpeed = new IntervalValue(0.4, 0.9);

  const buildVentSystem = (anchor: THREE.Object3D): ParticleSystem => {
    const system = new ParticleSystem({
      duration: 10,
      looping: true,
      startLife: new IntervalValue(0.45, 0.95),
      startSpeed,
      startSize: new IntervalValue(0.035, 0.085),
      emissionOverTime: emissionRate,
      maxParticle: 420,
      shape: new ConeEmitter({ radius: 0.08, angle: Math.PI / 9 }),
      material: particleMat,
      renderMode: RenderMode.BillBoard,
      behaviors: [
        new ColorOverLife(
          new Gradient(
            [
              [new THREE.Vector3(0.0, 0.65, 1.0), 0],
              [new THREE.Vector3(1.0, 0.42, 0.14), 0.75],
              [new THREE.Vector3(1.0, 0.25, 0.1), 1],
            ].map(([c, pos]) => new ColorKey(c as THREE.Vector3, pos as number)),
            [new AlphaKey(0.0, 0), new AlphaKey(0.75, 0.2), new AlphaKey(0.0, 1)]
          )
        ),
        new SizeOverLife(
          new PiecewiseBezier([
            [
              new Bezier(0.4, 1.0, 0.85, 0.0),
              0,
            ],
          ])
        ),
      ],
    });

    // Aim exhaust plume backward (-Z) and slightly upward (+Y)
    system.emitter.rotation.x = -Math.PI / 2 - 0.22;
    anchor.add(system.emitter);
    batchRenderer.addSystem(system);
    return system;
  };

  const leftSystem = buildVentSystem(leftAnchor);
  const rightSystem = buildVentSystem(rightAnchor);

  const update = (dtSeconds: number, thermalLoad: number, visible: boolean) => {
    batchRenderer.visible = visible;
    if (!visible) {
      emissionRate.value = 0;
      return;
    }

    emissionRate.value = 12 + thermalLoad * 95;
    startSpeed.a = 0.35 + thermalLoad * 0.9;
    startSpeed.b = 0.75 + thermalLoad * 1.45;
    batchRenderer.update(dtSeconds);
  };

  const dispose = () => {
    batchRenderer.deleteSystem(leftSystem);
    batchRenderer.deleteSystem(rightSystem);
    scene.remove(batchRenderer);
    spriteTex.dispose();
    particleMat.dispose();
  };

  return { batchRenderer, update, dispose };
}
