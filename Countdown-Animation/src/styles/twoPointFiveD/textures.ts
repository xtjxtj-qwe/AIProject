import {CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture} from 'three';
import {mulberry32} from '../../lib/math';
import type {BuildingBlock, SkylineSpec} from './data';

/**
 * 纯 Canvas 生成的程序化材质。
 * 这里只生成“城市表面信息”（窗格、店招、沥青、水泥砖、软阴影），
 * 不读取任何外部图片，也不使用生成式模型。
 */

const FACADE_BASES = ['#596166', '#6a6058', '#4d5b63', '#6c625d', '#53595b', '#5f5a50', '#46535b', '#3e4a52'];

const makeCanvas = (width: number, height: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const finishTexture = (canvas: HTMLCanvasElement, repeat?: readonly [number, number]): Texture => {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) {
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  texture.needsUpdate = true;
  return texture;
};

const drawNoise = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
  count: number,
  alpha: number,
): void => {
  const random = mulberry32(seed);
  for (let index = 0; index < count; index += 1) {
    const shade = Math.floor(110 + random() * 110);
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha * random()})`;
    const size = 1 + random() * 3;
    ctx.fillRect(random() * width, random() * height, size, size);
  }
};

/** 远景天际线专用：密集小窗，避免远处体块被读成几块巨大的发光面板。 */
export const createSkylineTexture = (block: SkylineSpec): Texture => {
  const width = 512;
  const height = 1024;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return finishTexture(canvas);

  const seed = block.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const random = mulberry32(seed);
  ctx.fillStyle = '#3b4852';
  ctx.fillRect(0, 0, width, height);
  drawNoise(ctx, width, height, seed, 2200, 0.12);

  const columns = 12;
  const floors = Math.max(12, Math.round(block.height * 1.35));
  const marginX = 22;
  const marginY = 18;
  const cellW = (width - marginX * 2) / columns;
  const cellH = (height - marginY * 2) / floors;
  for (let floor = 0; floor < floors; floor += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = marginX + column * cellW + cellW * 0.18;
      const y = marginY + floor * cellH + cellH * 0.22;
      const w = cellW * 0.64;
      const h = cellH * 0.5;
      const roll = random();
      ctx.fillStyle = roll < 0.08 ? '#d9ae72' : roll < 0.2 ? '#52636d' : '#1d2931';
      ctx.fillRect(x, y, w, h);
      if (roll < 0.08) {
        ctx.fillStyle = 'rgba(255, 222, 168, 0.28)';
        ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      }
    }
  }

  // 顶部压暗与底部街墙阴影，让体块有重量。
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, 'rgba(10, 16, 20, 0.32)');
  shade.addColorStop(0.35, 'rgba(10, 16, 20, 0.02)');
  shade.addColorStop(1, 'rgba(8, 12, 15, 0.5)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);

  return finishTexture(canvas);
};

/** 一张楼体正立面：底层店面、招牌带、规则窗格和少量亮窗。 */
export const createFacadeTexture = (block: BuildingBlock): Texture => {
  const width = 512;
  const height = 1024;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return finishTexture(canvas);

  const base = FACADE_BASES[block.variant % FACADE_BASES.length] ?? '#596166';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  // 石材/涂料的细微色差与大块污渍。
  drawNoise(ctx, width, height, block.variant * 73 + 11, 2400, 0.18);
  const wash = ctx.createLinearGradient(0, 0, 0, height);
  wash.addColorStop(0, 'rgba(255,255,255,0.10)');
  wash.addColorStop(0.45, 'rgba(255,255,255,0.015)');
  wash.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  const groundTop = 790;
  const upperBottom = groundTop - 42;
  const floors = Math.max(4, Math.round((block.height - 4) / 3.2));
  const floorHeight = (upperBottom - 32) / floors;
  const columns = 4;
  const columnWidth = (width - 58) / columns;

  // 竖向壁柱与楼层腰线。
  ctx.fillStyle = 'rgba(20, 27, 31, 0.28)';
  ctx.fillRect(20, 0, 10, groundTop);
  ctx.fillRect(width - 30, 0, 10, groundTop);
  for (let floor = 0; floor <= floors; floor += 1) {
    const y = 32 + floor * floorHeight;
    ctx.fillStyle = 'rgba(238, 229, 211, 0.16)';
    ctx.fillRect(18, y, width - 36, 3);
    ctx.fillStyle = 'rgba(8, 16, 20, 0.18)';
    ctx.fillRect(18, y + 3, width - 36, 5);
  }

  // 窗格：暗玻璃、局部暖光、窗台阴影。
  for (let floor = 0; floor < floors; floor += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = 34 + column * columnWidth + 12;
      const y = 48 + floor * floorHeight;
      const w = columnWidth - 26;
      const h = floorHeight - 24;
      ctx.fillStyle = 'rgba(10, 18, 23, 0.75)';
      ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
      const lit = (floor * 5 + column * 7 + block.variant * 3) % 9 < 3;
      ctx.fillStyle = lit ? '#f4c47f' : '#23323c';
      ctx.fillRect(x, y, w, h);
      if (lit) {
        const glow = ctx.createLinearGradient(x, y, x, y + h);
        glow.addColorStop(0, 'rgba(255, 239, 197, 0.95)');
        glow.addColorStop(1, 'rgba(211, 137, 75, 0.76)');
        ctx.fillStyle = glow;
        ctx.fillRect(x, y, w, h);
      }
      ctx.fillStyle = 'rgba(8, 13, 16, 0.55)';
      ctx.fillRect(x + w * 0.48, y, 2, h);
      ctx.fillRect(x, y + h * 0.5, w, 2);
      ctx.fillStyle = 'rgba(5, 9, 11, 0.30)';
      ctx.fillRect(x - 5, y + h + 5, w + 10, 6);
      if ((floor + column + block.variant) % 7 === 0) {
        ctx.fillStyle = 'rgba(23, 28, 30, 0.78)';
        ctx.fillRect(x + w - 26, y + h - 27, 26, 18);
        ctx.fillStyle = 'rgba(170, 163, 149, 0.55)';
        ctx.fillRect(x + w - 23, y + h - 24, 20, 2);
        ctx.fillRect(x + w - 23, y + h - 20, 20, 2);
      }
    }
  }

  // 招牌带。
  ctx.fillStyle = 'rgba(8, 13, 16, 0.90)';
  ctx.fillRect(0, upperBottom, width, 52);
  ctx.fillStyle = 'rgba(225, 184, 117, 0.14)';
  ctx.fillRect(0, upperBottom + 44, width, 3);
  if (block.shop) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 27px "Arial Narrow", Arial, sans-serif';
    ctx.fillStyle = '#eedab7';
    ctx.fillText(block.shop, width / 2, upperBottom + 25);
  }

  // 底层店面：大玻璃、暖光、门与雨棚阴影。
  ctx.fillStyle = 'rgba(16, 22, 25, 0.92)';
  ctx.fillRect(0, groundTop, width, height - groundTop);
  const storefrontGlow = ctx.createLinearGradient(0, groundTop, 0, height);
  storefrontGlow.addColorStop(0, 'rgba(255, 200, 126, 0.18)');
  storefrontGlow.addColorStop(1, 'rgba(255, 200, 126, 0.02)');
  ctx.fillStyle = storefrontGlow;
  ctx.fillRect(24, groundTop + 24, width - 48, height - groundTop - 42);
  for (let pane = 0; pane < 3; pane += 1) {
    const x = 30 + pane * 154;
    ctx.fillStyle = pane === 1 ? 'rgba(255, 205, 139, 0.55)' : 'rgba(72, 98, 109, 0.40)';
    ctx.fillRect(x, groundTop + 34, 132, 150);
    ctx.strokeStyle = 'rgba(7, 12, 15, 0.9)';
    ctx.lineWidth = 5;
    ctx.strokeRect(x, groundTop + 34, 132, 150);
    ctx.fillStyle = 'rgba(255, 229, 183, 0.16)';
    ctx.fillRect(x + 8, groundTop + 42, 8, 134);
  }
  ctx.fillStyle = 'rgba(5, 10, 13, 0.9)';
  ctx.fillRect(width - 96, groundTop + 38, 52, 150);
  ctx.fillStyle = '#d6b47b';
  ctx.fillRect(width - 58, groundTop + 106, 3, 3);
  ctx.fillStyle = 'rgba(210, 180, 130, 0.18)';
  ctx.fillRect(0, height - 12, width, 12);

  return finishTexture(canvas);
};

export const createSignTexture = (label: string, background: string, foreground: string): Texture => {
  const width = 1024;
  const height = 256;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return finishTexture(canvas);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = foreground;
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, width - 36, height - 36);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, width - 68, height - 68);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 92px "Arial Narrow", Arial, sans-serif';
  ctx.fillStyle = foreground;
  ctx.fillText(label, width / 2, height / 2 - 12);
  ctx.font = '500 27px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillText('OPEN LATE  ·  CITY WALK', width / 2, height / 2 + 64);
  return finishTexture(canvas);
};

export const createRoadTexture = (): Texture => {
  const width = 512;
  const height = 1024;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return finishTexture(canvas);
  ctx.fillStyle = '#363e44';
  ctx.fillRect(0, 0, width, height);
  drawNoise(ctx, width, height, 401, 4200, 0.22);

  const random = mulberry32(402);
  ctx.strokeStyle = 'rgba(9, 15, 19, 0.35)';
  for (let crack = 0; crack < 18; crack += 1) {
    ctx.beginPath();
    let x = random() * width;
    let y = random() * height;
    ctx.moveTo(x, y);
    for (let step = 0; step < 4; step += 1) {
      x += (random() - 0.5) * 90;
      y += 20 + random() * 70;
      ctx.lineTo(x, y);
    }
    ctx.lineWidth = 1 + random() * 2;
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(176, 181, 177, 0.05)';
  for (let patch = 0; patch < 10; patch += 1) {
    ctx.beginPath();
    ctx.ellipse(random() * width, random() * height, 20 + random() * 70, 4 + random() * 18, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return finishTexture(canvas, [3, 18]);
};

export const createSidewalkTexture = (): Texture => {
  const width = 512;
  const height = 512;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return finishTexture(canvas);
  ctx.fillStyle = '#77746d';
  ctx.fillRect(0, 0, width, height);
  drawNoise(ctx, width, height, 901, 2200, 0.15);
  ctx.strokeStyle = 'rgba(32, 36, 37, 0.40)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= width; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let tile = 0; tile < 12; tile += 1) {
    ctx.fillRect((tile % 4) * 128 + 6, Math.floor(tile / 4) * 128 + 6, 116, 2);
  }
  return finishTexture(canvas, [3, 18]);
};

export const createShadowTexture = (softness = 0.55): Texture => {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (!ctx) return finishTexture(canvas);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, `rgba(0, 0, 0, ${softness})`);
  gradient.addColorStop(0.45, `rgba(0, 0, 0, ${softness * 0.55})`);
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return finishTexture(canvas);
};

export const createGlowTexture = (): Texture => {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (!ctx) return finishTexture(canvas);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255, 239, 197, 0.95)');
  gradient.addColorStop(0.18, 'rgba(255, 210, 142, 0.62)');
  gradient.addColorStop(0.55, 'rgba(255, 186, 108, 0.18)');
  gradient.addColorStop(1, 'rgba(255, 186, 108, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return finishTexture(canvas);
};

/** 固定种子的 128×128 胶片颗粒，做成 data URL 叠在画面最上层。 */
export const createGrainDataUrl = (): string => {
  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const image = ctx.createImageData(size, size);
  const random = mulberry32(2309);
  for (let index = 0; index < image.data.length; index += 4) {
    const value = Math.floor(80 + random() * 175);
    image.data[index] = value;
    image.data[index + 1] = value;
    image.data[index + 2] = value;
    image.data[index + 3] = Math.floor(12 + random() * 28);
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
};
