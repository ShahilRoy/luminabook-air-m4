import * as THREE from 'three/webgpu';

const MM_PER_UNIT = 142.5;

/**
 * Generates a precision studio floor mat texture inspired by industrial hardware design labs.
 * Features radial-faded 1 cm / 5 cm grids and a millimeter scale along the front edge.
 */
export function createStudioFloorTexture(size = 1024, span = 8): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  ctx.fillStyle = '#f5f6f9';
  ctx.fillRect(0, 0, size, size);

  const ppu = size / span;
  const cm = (ppu * 10) / MM_PER_UNIT;
  const cx = size / 2;
  const cy = size / 2;

  const fade = (x: number, y: number): number => {
    const d = Math.hypot(x - cx, y - cy) / (size / 2);
    return Math.max(0, 1 - Math.pow(d / 0.88, 2.2));
  };

  const seg = 16;
  for (let i = -48; i <= 48; i += 1) {
    const p = cx + i * cm;
    if (p < 0 || p > size) continue;
    const major = i % 5 === 0;
    for (let s = 0; s < size; s += seg) {
      for (const vertical of [true, false]) {
        const x = vertical ? p : s + seg / 2;
        const y = vertical ? s + seg / 2 : p;
        const alpha = fade(x, y) * (major ? 0.14 : 0.055);
        if (alpha < 0.004) continue;
        ctx.fillStyle = `rgba(17, 19, 23, ${alpha})`;
        if (vertical) {
          ctx.fillRect(p - (major ? 0.9 : 0.5), s, major ? 1.8 : 1.0, seg);
        } else {
          ctx.fillRect(s, p - (major ? 0.9 : 0.5), seg, major ? 1.8 : 1.0);
        }
      }
    }
  }

  // Millimeter engineering ruler near front edge
  const rulerY = cy + 3.8 * cm * 2.1;
  ctx.fillStyle = 'rgba(17, 19, 23, 0.42)';
  for (let mm = -140; mm <= 140; mm += 1) {
    const x = cx + (mm * cm) / 10;
    const tickLen = mm % 10 === 0 ? 16 : mm % 5 === 0 ? 10 : 5;
    const alpha = fade(x, rulerY) * 0.85;
    if (alpha < 0.02) continue;
    ctx.globalAlpha = alpha;
    ctx.fillRect(x - 0.5, rulerY, 1, tickLen);
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Generates a crisp procedural keycap glyph & backlit micro-grid texture for the keyboard deck.
 */
export function createKeyboardDeckTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  ctx.fillStyle = '#191c22';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const rows = [14, 14, 13, 12, 8];
  const padX = 28;
  const padY = 26;
  const usableW = canvas.width - padX * 2;
  const usableH = canvas.height - padY * 2;
  const rowH = usableH / rows.length;

  rows.forEach((cols, rIdx) => {
    const gap = 8;
    const cellW = (usableW - gap * (cols - 1)) / cols;
    const cellH = rowH - gap;
    const y = padY + rIdx * rowH + gap * 0.5;

    for (let c = 0; c < cols; c += 1) {
      let x = padX + c * (cellW + gap);
      let w = cellW;

      // Wide spacebar in bottom row
      if (rIdx === 4 && c === 3) {
        w = cellW * 2.4 + gap;
      } else if (rIdx === 4 && c > 3) {
        x += cellW * 1.4 + gap;
        if (c === rows[4] - 1) continue;
      }

      ctx.fillStyle = '#232730';
      ctx.beginPath();
      ctx.roundRect(x, y, w, cellH, 6);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
