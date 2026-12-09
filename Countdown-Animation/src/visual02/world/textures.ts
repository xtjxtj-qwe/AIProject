/**
 * 纯 Canvas 生成的程序化贴图与 IBL 环境。
 * 不读取任何外部图片，不使用生成式模型。
 * 所有贴图都固定种子，保证 600 帧渲染完全可复现。
 */

import {
  CanvasTexture,
  EquirectangularReflectionMapping,
  RepeatWrapping,
  SRGBColorSpace,
  DataTexture,
  RGBAFormat,
  UnsignedByteType,
  LinearFilter,
} from 'three';
import {mulberry32} from '../spec';

const makeCanvas = (width: number, height: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const finish = (
  canvas: HTMLCanvasElement,
  repeat?: readonly [number, number],
  srgb = true,
): CanvasTexture => {
  const texture = new CanvasTexture(canvas);
  if (srgb) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) {
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  texture.needsUpdate = true;
  return texture;
};

const noiseFill = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
  count: number,
  alpha: number,
  tint: readonly [number, number, number] = [255, 255, 255],
): void => {
  const random = mulberry32(seed);
  for (let i = 0; i < count; i += 1) {
    const s = 0.35 + random() * 0.65;
    ctx.fillStyle = `rgba(${Math.round(tint[0] * s)},${Math.round(tint[1] * s)},${Math.round(tint[2] * s)},${alpha * (0.35 + random() * 0.65)})`;
    const size = 1 + random() * 3.2;
    ctx.fillRect(random() * width, random() * height, size, size);
  }
};

// ---------------------------------------------------------------- 路面

/** 湿沥青：底色偏冷，带车辙、补丁、细裂纹。 */
export const createAsphaltTexture = (): CanvasTexture => {
  const size = 1024;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d')!;
  const random = mulberry32(11);
  ctx.fillStyle = '#20262b';
  ctx.fillRect(0, 0, size, size);
  noiseFill(ctx, size, size, 12, 22000, 0.16);
  noiseFill(ctx, size, size, 13, 9000, 0.1, [140, 150, 158]);

  // 车辙：沿 V 方向的两条更暗、更湿的带。
  for (const x of [size * 0.3, size * 0.7]) {
    const grad = ctx.createLinearGradient(x - 90, 0, x + 90, 0);
    grad.addColorStop(0, 'rgba(10,14,17,0)');
    grad.addColorStop(0.5, 'rgba(8,11,14,0.5)');
    grad.addColorStop(1, 'rgba(10,14,17,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 90, 0, 180, size);
  }

  // 补丁与裂纹。
  for (let i = 0; i < 26; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const w = 40 + random() * 180;
    const h = 14 + random() * 70;
    ctx.fillStyle = `rgba(30,36,41,${0.3 + random() * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 42; i += 1) {
    ctx.beginPath();
    let x = random() * size;
    let y = random() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s += 1) {
      x += (random() - 0.5) * 70;
      y += 12 + random() * 46;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(6,9,11,${0.25 + random() * 0.3})`;
    ctx.lineWidth = 0.8 + random() * 1.6;
    ctx.stroke();
  }
  return finish(canvas, [3, 12]);
};

/** 粗糙度：水洼处接近 0（镜面），干燥处 0.75。 */
export const createWetRoughnessTexture = (): CanvasTexture => {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d')!;
  const random = mulberry32(77);
  ctx.fillStyle = '#a8a8a8';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 46; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const r = 20 + random() * 110;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(6,6,6,0.95)');
    grad.addColorStop(0.55, 'rgba(30,30,30,0.6)');
    grad.addColorStop(1, 'rgba(120,120,120,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.45 + random() * 0.7), random() * 3.14, 0, Math.PI * 2);
    ctx.fill();
  }
  noiseFill(ctx, size, size, 78, 12000, 0.2);
  const texture = finish(canvas, [3, 12], false);
  return texture;
};

/** 由高度场转法线：雨滴涟漪 + 细颗粒。 */
export const createRippleNormalTexture = (): CanvasTexture => {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d')!;
  const image = ctx.createImageData(size, size);
  const random = mulberry32(303);
  const height = new Float32Array(size * size);
  const ripples: {x: number; y: number; r: number; a: number}[] = [];
  for (let i = 0; i < 26; i += 1) {
    ripples.push({x: random() * size, y: random() * size, r: 6 + random() * 24, a: 0.5 + random() * 0.5});
  }
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let h = 0;
      for (const rp of ripples) {
        const dx = x - rp.x;
        const dy = y - rp.y;
        const d = Math.hypot(dx, dy);
        h += Math.sin(d * 0.55 - 1.2) * Math.exp(-d / 28) * rp.a * 0.5;
        // 周期包裹，保证可平铺
        const dx2 = x - rp.x + (dx > size / 2 ? -size : dx < -size / 2 ? size : 0);
        const dy2 = y - rp.y + (dy > size / 2 ? -size : dy < -size / 2 ? size : 0);
        const d2 = Math.hypot(dx2, dy2);
        h += Math.sin(d2 * 0.55 - 1.2) * Math.exp(-d2 / 28) * rp.a * 0.5;
      }
      h += (random() - 0.5) * 0.1;
      height[y * size + x] = h;
    }
  }
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const l = height[y * size + ((x - 1 + size) % size)] ?? 0;
      const r = height[y * size + ((x + 1) % size)] ?? 0;
      const u = height[((y - 1 + size) % size) * size + x] ?? 0;
      const d = height[((y + 1) % size) * size + x] ?? 0;
      const nx = (l - r) * 1.3;
      const ny = (u - d) * 1.3;
      const nz = 1;
      const len = Math.hypot(nx, ny, nz);
      const i = (y * size + x) * 4;
      image.data[i] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      image.data[i + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      image.data[i + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = finish(canvas, [7, 18], false);
  return texture;
};

export const createSidewalkTexture = (): CanvasTexture => {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#4c4f50';
  ctx.fillRect(0, 0, size, size);
  noiseFill(ctx, size, size, 91, 9000, 0.16);
  const random = mulberry32(92);
  const tile = 128;
  for (let y = 0; y < size; y += tile) {
    for (let x = 0; x < size; x += tile) {
      ctx.fillStyle = `rgba(255,255,255,${0.02 + random() * 0.05})`;
      ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
    }
  }
  ctx.strokeStyle = 'rgba(12,15,16,0.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= size; i += tile) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }
  return finish(canvas, [4, 20]);
};

// ---------------------------------------------------------------- 建筑立面

type FacadeVariant = {
  readonly base: string;
  readonly trim: string;
  readonly warmChance: number;
  readonly floors: number;
  readonly columns: number;
  readonly shop: boolean;
};

const VARIANTS: readonly FacadeVariant[] = [
  {base: '#262b2f', trim: '#353c42', warmChance: 0.13, floors: 12, columns: 7, shop: true},
  {base: '#2d2a27', trim: '#3d3934', warmChance: 0.18, floors: 10, columns: 6, shop: true},
  {base: '#23282c', trim: '#2f373d', warmChance: 0.09, floors: 15, columns: 8, shop: false},
  {base: '#2a282c', trim: '#37343b', warmChance: 0.15, floors: 9, columns: 5, shop: true},
  {base: '#202326', trim: '#2b3034', warmChance: 0.07, floors: 17, columns: 8, shop: false},
];

export type FacadeMaps = {
  readonly map: CanvasTexture;
  readonly emissiveMap: CanvasTexture;
};

/** 一张立面同时输出漫反射与自发光（窗光），避免整栋楼发亮。 */
export const createFacadeMaps = (variant: number, seed: number): FacadeMaps => {
  const v = VARIANTS[variant % VARIANTS.length] ?? VARIANTS[0]!;
  const width = 512;
  const height = 1024;
  const colorCanvas = makeCanvas(width, height);
  const emissiveCanvas = makeCanvas(width, height);
  const ctx = colorCanvas.getContext('2d')!;
  const ectx = emissiveCanvas.getContext('2d')!;
  ctx.fillStyle = v.base;
  ctx.fillRect(0, 0, width, height);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, width, height);
  noiseFill(ctx, width, height, seed, 6000, 0.14);

  const random = mulberry32(seed + 7);
  const groundTop = v.shop ? 800 : 940;
  const usable = groundTop - 40;
  const floorH = usable / v.floors;
  const colW = (width - 48) / v.columns;

  // 竖向壁柱 + 楼层线
  ctx.fillStyle = v.trim;
  ctx.fillRect(12, 0, 16, groundTop);
  ctx.fillRect(width - 28, 0, 16, groundTop);
  for (let f = 0; f <= v.floors; f += 1) {
    const y = 40 + f * floorH;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(20, y - 3, width - 40, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(20, y + 2, width - 40, 4);
  }

  for (let f = 0; f < v.floors; f += 1) {
    for (let c = 0; c < v.columns; c += 1) {
      const x = 30 + c * colW + colW * 0.16;
      const y = 46 + f * floorH;
      const w = colW * 0.68;
      const h = floorH * 0.58;
      ctx.fillStyle = 'rgba(5,8,10,0.9)';
      ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
      const lit = random() < v.warmChance;
      if (lit) {
        const tint = random();
        const warm: readonly [number, number, number] =
          tint < 0.72 ? [255, 196, 128] : tint < 0.9 ? [214, 232, 255] : [255, 148, 96];
        ctx.fillStyle = `rgb(${warm[0]},${warm[1]},${warm[2]})`;
        ctx.fillRect(x, y, w, h);
        ectx.fillStyle = `rgb(${warm[0] * 0.85},${warm[1] * 0.8},${warm[2] * 0.7})`;
        ectx.fillRect(x, y, w, h);
        // 窗帘/遮挡：在自发光上切一块暗区，避免整齐的灯箱感
        if (random() < 0.6) {
          const bw = w * (0.2 + random() * 0.35);
          const bx = x + random() * (w - bw);
          ctx.fillStyle = 'rgba(0,0,0,0.55)';
          ctx.fillRect(bx, y, bw, h);
          ectx.fillStyle = 'rgba(0,0,0,0.75)';
          ectx.fillRect(bx, y, bw, h);
        }
      } else {
        ctx.fillStyle = random() < 0.3 ? '#0d1418' : '#111a20';
        ctx.fillRect(x, y, w, h);
      }
      ctx.fillStyle = 'rgba(6,9,11,0.85)';
      ctx.fillRect(x + w * 0.47, y, 3, h);
      ctx.fillRect(x, y + h * 0.52, w, 1.5);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(x - 6, y + h + 4, w + 12, 6);
    }
  }

  // 空调外机与管道：让立面不只是网格
  for (let i = 0; i < 28; i += 1) {
    const x = 24 + random() * (width - 80);
    const y = 60 + random() * (groundTop - 120);
    const w = 22 + random() * 26;
    const h = 16 + random() * 18;
    ctx.fillStyle = 'rgba(18,22,25,0.9)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(120,126,130,0.25)';
    ctx.fillRect(x + 2, y + 2, w - 4, 2);
  }

  if (v.shop) {
    // 底层店面：暖光橱窗 + 招牌带
    ctx.fillStyle = '#12171a';
    ctx.fillRect(0, groundTop, width, height - groundTop);
    const glow = ctx.createLinearGradient(0, groundTop, 0, height);
    glow.addColorStop(0, 'rgba(255,186,108,0.30)');
    glow.addColorStop(0.55, 'rgba(255,168,92,0.16)');
    glow.addColorStop(1, 'rgba(120,80,50,0.02)');
    ctx.fillStyle = glow;
    ctx.fillRect(20, groundTop + 26, width - 40, height - groundTop - 40);

    for (let p = 0; p < 3; p += 1) {
      const x = 28 + p * ((width - 56) / 3);
      const w = (width - 56) / 3 - 14;
      ctx.fillStyle = p === 1 ? 'rgba(255,214,150,0.62)' : 'rgba(120,152,164,0.28)';
      ctx.fillRect(x, groundTop + 40, w, 150);
      if (p === 1) {
        ectx.fillStyle = 'rgba(255,190,120,0.9)';
        ectx.fillRect(x, groundTop + 40, w, 150);
      }
      // 货架剪影
      for (let s = 0; s < 4; s += 1) {
        ctx.fillStyle = 'rgba(40,30,24,0.35)';
        ctx.fillRect(x + 8, groundTop + 64 + s * 32, w - 16, 5);
      }
      ctx.strokeStyle = 'rgba(5,8,10,0.95)';
      ctx.lineWidth = 6;
      ctx.strokeRect(x, groundTop + 40, w, 150);
    }
  } else {
    // 无店面：卷帘门 + 涂鸦
    ctx.fillStyle = '#1a1f22';
    ctx.fillRect(0, groundTop, width, height - groundTop);
    for (let y = groundTop; y < height; y += 12) {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(0, y, width, 4);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, groundTop, width, 8);
  }

  // 底部积水污渍
  const bottom = ctx.createLinearGradient(0, height - 90, 0, height);
  bottom.addColorStop(0, 'rgba(0,0,0,0)');
  bottom.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, height - 90, width, 90);

  return {
    map: finish(colorCanvas),
    emissiveMap: finish(emissiveCanvas),
  };
};

/** 远景天际线：只保留剪影与稀疏窗点。 */
export const createSkylineTexture = (seed: number): CanvasTexture => {
  const width = 256;
  const height = 1024;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d')!;
  const random = mulberry32(seed);
  ctx.fillStyle = '#0d1317';
  ctx.fillRect(0, 0, width, height);
  const cols = 9;
  const rows = 26;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (random() < 0.12) {
        ctx.fillStyle = random() < 0.7 ? 'rgba(255,196,132,0.85)' : 'rgba(150,190,220,0.6)';
        ctx.fillRect(10 + c * 26, 30 + r * 37, 12, 18);
      }
    }
  }
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0, 'rgba(0,0,0,0.1)');
  fade.addColorStop(0.7, 'rgba(0,0,0,0.35)');
  fade.addColorStop(1, 'rgba(0,0,0,0.85)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, height);
  return finish(canvas);
};

// ---------------------------------------------------------------- 招牌 / 霓虹

export type SignSpec = {
  readonly text: string;
  readonly sub?: string;
  readonly color: string;
  readonly bg: string;
  readonly vertical?: boolean;
};

const SIGN_FONT = '"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';

export const createNeonSignTexture = (spec: SignSpec): CanvasTexture => {
  const wide = spec.vertical ? 256 : 1024;
  const tall = spec.vertical ? 1024 : 320;
  const canvas = makeCanvas(wide, tall);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = spec.bg;
  ctx.fillRect(0, 0, wide, tall);

  // 内框
  ctx.strokeStyle = spec.color;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = spec.vertical ? 4 : 6;
  ctx.strokeRect(14, 14, wide - 28, tall - 28);
  ctx.globalAlpha = 1;

  ctx.shadowColor = spec.color;
  ctx.shadowBlur = 28;
  ctx.fillStyle = spec.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (spec.vertical) {
    const chars = [...spec.text];
    const step = (tall - 120) / Math.max(1, chars.length);
    chars.forEach((ch, i) => {
      ctx.font = `700 ${Math.min(120, step * 0.82)}px ${SIGN_FONT}`;
      ctx.fillText(ch, wide / 2, 70 + step * (i + 0.5));
    });
  } else {
    ctx.font = `700 ${spec.sub ? 132 : 150}px ${SIGN_FONT}`;
    ctx.fillText(spec.text, wide / 2, spec.sub ? tall * 0.4 : tall * 0.5);
    if (spec.sub) {
      ctx.shadowBlur = 12;
      ctx.globalAlpha = 0.75;
      ctx.font = `400 40px ${SIGN_FONT}`;
      ctx.fillText(spec.sub, wide / 2, tall * 0.75);
      ctx.globalAlpha = 1;
    }
  }

  // 灯管衰减：边缘略暗
  const vig = ctx.createLinearGradient(0, 0, 0, tall);
  vig.addColorStop(0, 'rgba(0,0,0,0.35)');
  vig.addColorStop(0.5, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, wide, tall);
  return finish(canvas);
};

/** 倒计时数字：透明底，白字 + 冷光边。 */
export const createCountdownTexture = (): CanvasTexture => {
  const width = 1024;
  const height = 384;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);
  return finish(canvas);
};

// ---------------------------------------------------------------- 光晕 / 蒸汽

export const createGlowTexture = (inner = 'rgba(255,244,222,1)', outer = 'rgba(255,170,90,0)'): CanvasTexture => {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.14, 'rgba(255,236,205,0.78)');
  grad.addColorStop(0.42, 'rgba(255,196,130,0.22)');
  grad.addColorStop(1, outer);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finish(canvas);
};

export const createSoftCircleTexture = (): CanvasTexture => {
  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finish(canvas);
};

export const createSteamTexture = (): CanvasTexture => {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d')!;
  const random = mulberry32(515);
  ctx.clearRect(0, 0, size, size);
  for (let i = 0; i < 60; i += 1) {
    const x = size * 0.5 + (random() - 0.5) * size * 0.55;
    const y = size * 0.5 + (random() - 0.5) * size * 0.55;
    const r = 18 + random() * 46;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.05 + random() * 0.1;
    grad.addColorStop(0, `rgba(230,238,244,${a})`);
    grad.addColorStop(1, 'rgba(230,238,244,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return finish(canvas);
};

// ---------------------------------------------------------------- 环境光照

/**
 * 用 Canvas 画一张等距柱状投影的夜景环境：暗天顶 + 地平线霓虹带 + 地面湿光。
 * 交给 PMREM 之后给湿路面和金属提供真实方向的高光。
 */
export const createEnvironmentTexture = (): CanvasTexture => {
  const width = 1024;
  const height = 512;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d')!;
  const random = mulberry32(818);

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#05080c');
  sky.addColorStop(0.34, '#0d1620');
  sky.addColorStop(0.5, '#26313a');
  sky.addColorStop(0.56, '#4a3a33');
  sky.addColorStop(0.72, '#121a20');
  sky.addColorStop(1, '#070a0d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // 地平线霓虹团块
  const neon = ['#ff9a4d', '#ff5f52', '#54c8ff', '#ffd27a', '#8d6bff', '#3fe0c0'];
  for (let i = 0; i < 90; i += 1) {
    const x = random() * width;
    const y = height * (0.44 + random() * 0.14);
    const r = 10 + random() * 70;
    const color = neon[Math.floor(random() * neon.length)] ?? '#ff9a4d';
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.1 + random() * 0.3;
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
  // 地面湿反射：地平线下方的暖色拖影
  for (let i = 0; i < 40; i += 1) {
    const x = random() * width;
    const w = 6 + random() * 40;
    const grad = ctx.createLinearGradient(0, height * 0.55, 0, height);
    grad.addColorStop(0, 'rgba(255,180,110,0.35)');
    grad.addColorStop(1, 'rgba(255,140,70,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, height * 0.55, w, height * 0.45);
  }

  const texture = finish(canvas);
  texture.mapping = EquirectangularReflectionMapping;
  return texture;
};

/** 供后期做颗粒的随机噪声图（避免每帧重新生成）。 */
export const createNoiseTexture = (size = 256): DataTexture => {
  const data = new Uint8Array(size * size * 4);
  const random = mulberry32(4242);
  for (let i = 0; i < size * size; i += 1) {
    const v = Math.floor(random() * 255);
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const texture = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
};
