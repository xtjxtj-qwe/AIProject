/**
 * 头顶倒计时：Canvas 逐帧重绘的数字灯牌。
 * 数字是叙事核心，所以做成“实体发光板”——有底衬、有刻度、有呼吸脉冲，
 * 归零时整块牌子先过曝再定住。
 */

import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import {clamp01, smoothstep} from '../spec';
import {createGlowTexture} from './textures';

const W = 1024;
const H = 384;

export type Hud = {
  readonly group: Group;
  readonly update: (options: {
    readonly value: number;
    readonly alpha: number;
    readonly scale: number;
    readonly energy: number;
    readonly label: string;
    readonly progress: number;
  }) => void;
};

export const createHud = (width: number, height: number, glowColor: string): Hud => {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;

  const group = new Group();
  const plate = new Mesh(
    new PlaneGeometry(width, height),
    new MeshBasicMaterial({map: texture, transparent: true, depthWrite: false, toneMapped: false, side: DoubleSide}),
  );
  group.add(plate);

  const halo = new Mesh(
    new PlaneGeometry(width * 2.4, height * 3.2),
    new MeshBasicMaterial({
      map: createGlowTexture(),
      color: new Color(glowColor),
      transparent: true,
      opacity: 0.55,
      blending: AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  halo.position.z = -0.01;
  group.add(halo);

  let lastKey = '';
  const plateMat = plate.material as MeshBasicMaterial;
  const haloMat = halo.material as MeshBasicMaterial;

  const update: Hud['update'] = ({value, alpha, scale, energy, label, progress}) => {
    const key = `${value}|${Math.round(progress * 40)}|${label}|${energy > 0.4 ? 1 : 0}`;
    if (key !== lastKey) {
      lastKey = key;
      ctx.clearRect(0, 0, W, H);

      // 底衬：极淡的横向渐隐，保证数字在任何背景上都可读
      const bg = ctx.createLinearGradient(0, 0, W, 0);
      bg.addColorStop(0, 'rgba(4,8,12,0)');
      bg.addColorStop(0.18, 'rgba(4,8,12,0.42)');
      bg.addColorStop(0.82, 'rgba(4,8,12,0.42)');
      bg.addColorStop(1, 'rgba(4,8,12,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 70, W, H - 150);

      const zero = value <= 0;
      const main = zero ? '#ffe2d6' : '#f4f7fa';
      const accent = zero ? '#ff6a4a' : '#9fd8ff';

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.72;
      ctx.font = '500 30px "Arial Narrow", Arial, sans-serif';
      ctx.fillText(label, W / 2, 52);
      ctx.globalAlpha = 1;

      // 主数字
      ctx.font = '700 224px "Arial Narrow", Arial, sans-serif';
      ctx.shadowColor = zero ? 'rgba(255,90,60,0.9)' : 'rgba(150,210,255,0.85)';
      ctx.shadowBlur = 42;
      ctx.fillStyle = main;
      ctx.fillText(`00:${String(value).padStart(2, '0')}`, W / 2, 208);
      ctx.shadowBlur = 16;
      ctx.fillText(`00:${String(value).padStart(2, '0')}`, W / 2, 208);
      ctx.shadowBlur = 0;

      // 刻度线：随剩余时间收缩
      const barW = W * 0.62;
      ctx.strokeStyle = 'rgba(180,210,235,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - barW / 2, 330);
      ctx.lineTo(W / 2 + barW / 2, 330);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W / 2 - barW / 2, 330);
      ctx.lineTo(W / 2 - barW / 2 + barW * clamp01(progress), 330);
      ctx.stroke();

      // 每秒 12 条小刻度
      ctx.strokeStyle = 'rgba(160,195,225,0.22)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 12; i += 1) {
        const x = W / 2 - barW / 2 + (barW / 12) * i;
        ctx.beginPath();
        ctx.moveTo(x, 318);
        ctx.lineTo(x, 342);
        ctx.stroke();
      }

      if (energy > 0.4) {
        ctx.fillStyle = `rgba(255,255,255,${0.12 + energy * 0.2})`;
        ctx.fillRect(0, 0, W, H);
      }
      texture.needsUpdate = true;
    }

    group.visible = alpha > 0.002;
    plateMat.opacity = alpha;
    haloMat.opacity = alpha * (0.4 + energy * 0.5);
    group.scale.setScalar(scale);
  };

  return {group, update};
};

/** 结尾的巨型 00:09：用同一套画法，但压暗、放大，作为雨幕里的记忆点。 */
export const createFinalHud = (): Hud => {
  const hud = createHud(9.6, 3.6, '#8fd0ff');
  hud.group.traverse((child) => {
    if (child instanceof Mesh) {
      const mat = child.material as MeshBasicMaterial;
      if (mat.map) mat.opacity = 0.55;
    }
  });
  return hud;
};

export const hudAppear = (frame: number): number => smoothstep(0, 26, frame);
