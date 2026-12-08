import {CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture} from 'three';
import {mulberry32} from '../../lib/math';
import {ISO} from './theme';

/**
 * 等距版程序化材质：全部由 Canvas 现场绘制，不读取任何外部图片/模型/视频。
 * 立面用“2×2 窗格”小贴图按建筑尺寸重复，避免为每栋楼单独烘焙一张大图（软件渲染下太贵）。
 */

const makeCanvas = (width: number, height: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const finish = (canvas: HTMLCanvasElement, repeat?: readonly [number, number]): Texture => {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 2;
  if (repeat) {
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  texture.needsUpdate = true;
  return texture;
};

const FACADE_BASE = ['#6a7580', '#767a70', '#5f6c76', '#7a7064', '#666c73', '#586671'] as const;
const FACADE_TILE_METERS = {x: 3.6, y: 3.2} as const;

const facadeCache = new Map<number, Texture>();

/** 立面贴图：同一 variant 共享一张 128×128 小图，靠 repeat 铺满整面墙。 */
const facadeSource = (variant: number): Texture => {
  const cached = facadeCache.get(variant);
  if (cached) return cached;

  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const base = FACADE_BASE[variant % FACADE_BASE.length] ?? '#4d5862';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    const random = mulberry32(1700 + variant * 31);
    // 楼层腰线
    for (let row = 0; row <= 2; row += 1) {
      ctx.fillStyle = 'rgba(240, 235, 224, 0.10)';
      ctx.fillRect(0, row * 64 - 1, size, 2);
      ctx.fillStyle = 'rgba(8, 12, 15, 0.24)';
      ctx.fillRect(0, row * 64 + 1, size, 3);
    }
    // 2×2 窗格
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        const x = 10 + col * 64;
        const y = 12 + row * 64;
        const w = 44;
        const h = 36;
        ctx.fillStyle = 'rgba(9, 14, 18, 0.55)';
        ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
        const lit = random() < 0.34;
        if (lit) {
          const glow = ctx.createLinearGradient(x, y, x, y + h);
          glow.addColorStop(0, ISO.windowLit);
          glow.addColorStop(1, '#d99a52');
          ctx.fillStyle = glow;
        } else {
          ctx.fillStyle = ISO.windowDark;
        }
        ctx.fillRect(x, y, w, h);
        // 中梃
        ctx.fillStyle = 'rgba(6, 10, 13, 0.62)';
        ctx.fillRect(x + w / 2 - 1, y, 2, h);
        // 窗台
        ctx.fillStyle = 'rgba(4, 7, 9, 0.34)';
        ctx.fillRect(x - 3, y + h + 2, w + 6, 4);
      }
    }
  }

  const texture = finish(canvas);
  facadeCache.set(variant, texture);
  return texture;
};

/** 按墙面实际尺寸生成带正确重复次数的克隆（共享同一张图，不额外占显存）。 */
export const facadeFor = (variant: number, widthMeters: number, heightMeters: number): Texture => {
  const source = facadeSource(variant);
  const texture = source.clone();
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(
    Math.max(1, Math.round(widthMeters / FACADE_TILE_METERS.x)),
    Math.max(1, Math.round(heightMeters / FACADE_TILE_METERS.y)),
  );
  return texture;
};

const asphaltCache = {current: null as Texture | null};

export const createAsphalt = (): Texture => {
  if (asphaltCache.current) return asphaltCache.current;
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = ISO.road;
    ctx.fillRect(0, 0, size, size);
    const random = mulberry32(9021);
    for (let index = 0; index < 2400; index += 1) {
      const shade = Math.floor(70 + random() * 60);
      ctx.fillStyle = `rgba(${shade}, ${shade + 4}, ${shade + 8}, ${0.05 + random() * 0.16})`;
      ctx.fillRect(random() * size, random() * size, 1 + random() * 2, 1 + random() * 2);
    }
    // 两处极淡的补丁，避免整片死板
    for (let patch = 0; patch < 3; patch += 1) {
      ctx.fillStyle = 'rgba(150, 156, 160, 0.035)';
      ctx.beginPath();
      ctx.ellipse(random() * size, random() * size, 24 + random() * 40, 10 + random() * 20, random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const texture = finish(canvas, [4, 24]);
  asphaltCache.current = texture;
  return texture;
};

const pavementCache = {current: null as Texture | null};

/** 人行道：方形铺装 + 缝线；等距下读作整齐的方格，正好强化“沙盘”感。 */
export const createPavement = (): Texture => {
  if (pavementCache.current) return pavementCache.current;
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = ISO.sidewalk;
    ctx.fillRect(0, 0, size, size);
    const random = mulberry32(4477);
    for (let index = 0; index < 1800; index += 1) {
      const shade = Math.floor(120 + random() * 60);
      ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade - 4}, ${0.04 + random() * 0.1})`;
      ctx.fillRect(random() * size, random() * size, 1 + random() * 2, 1 + random() * 2);
    }
    ctx.strokeStyle = 'rgba(28, 32, 36, 0.42)';
    ctx.lineWidth = 2;
    for (let line = 0; line <= size; line += 64) {
      ctx.beginPath();
      ctx.moveTo(line, 0);
      ctx.lineTo(line, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, line);
      ctx.lineTo(size, line);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let tile = 0; tile < 16; tile += 1) {
      ctx.fillRect((tile % 4) * 64 + 3, Math.floor(tile / 4) * 64 + 3, 58, 2);
    }
  }
  const texture = finish(canvas, [3, 3]);
  pavementCache.current = texture;
  return texture;
};

/** 底板：等距沙盘的外圈地面，带很淡的 10m 网格。 */
export const createBoard = (): Texture => {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = ISO.ground;
    ctx.fillRect(0, 0, size, size);
    const random = mulberry32(3311);
    for (let index = 0; index < 900; index += 1) {
      const shade = Math.floor(60 + random() * 40);
      ctx.fillStyle = `rgba(${shade}, ${shade + 4}, ${shade + 8}, ${0.05 + random() * 0.08})`;
      ctx.fillRect(random() * size, random() * size, 2, 2);
    }
    ctx.strokeStyle = ISO.groundLine;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0.5);
    ctx.lineTo(size, 0.5);
    ctx.moveTo(0.5, 0);
    ctx.lineTo(0.5, size);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  return finish(canvas, [40, 40]);
};

export const createShadowTexture = (softness = 0.5): Texture => {
  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, `rgba(0, 0, 0, ${softness})`);
    gradient.addColorStop(0.5, `rgba(0, 0, 0, ${softness * 0.5})`);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return finish(canvas);
};

export const createGlowTexture = (): Texture => {
  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255, 240, 205, 0.9)');
    gradient.addColorStop(0.3, 'rgba(255, 205, 140, 0.4)');
    gradient.addColorStop(1, 'rgba(255, 190, 120, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return finish(canvas);
};

/** 固定种子颗粒，叠在最上层，让大片平涂色块不至于“数码感”。 */
export const createGrainDataUrl = (): string => {
  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const image = ctx.createImageData(size, size);
  const random = mulberry32(6151);
  for (let index = 0; index < image.data.length; index += 4) {
    const value = Math.floor(90 + random() * 150);
    image.data[index] = value;
    image.data[index + 1] = value;
    image.data[index + 2] = value;
    image.data[index + 3] = Math.floor(10 + random() * 22);
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
};
