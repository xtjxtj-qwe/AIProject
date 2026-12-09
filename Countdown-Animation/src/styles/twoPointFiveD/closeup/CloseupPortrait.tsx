import {useMemo} from 'react';
import {CanvasTexture, SRGBColorSpace} from 'three';
import type {CloseupMotion} from './performance';

/**
 * VISUAL-08 的 2.5D 主角肖像层。
 *
 * 不是 3D 头骨，也不是把 3D 头贴上平面贴图：整张脸、眼睛、眉毛、
 * 鼻子、嘴、头发和脖子都用确定性 Canvas 笔画逐帧重画，再作为一块
 * 朝向摄影机的角色层放进 2.5D 城市。这样近景不会出现 3D 球头 +
 * 小五官造成的“玩偶脸”，也不会出现头骨和贴片之间的接缝。
 *
 * 头部高度约 0.256m；画布中头顶到下巴约 700px，对应 6.9 头身。
 */

const W = 1024;
const H = 1600;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

const softEllipse = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  inner: string,
  outer: string,
  rot = 0,
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

const facePath = (ctx: CanvasRenderingContext2D): void => {
  ctx.beginPath();
  ctx.moveTo(512, 158);
  ctx.bezierCurveTo(604, 158, 660, 250, 666, 380);
  ctx.bezierCurveTo(674, 520, 650, 656, 600, 764);
  ctx.bezierCurveTo(570, 824, 454, 824, 424, 764);
  ctx.bezierCurveTo(374, 656, 350, 520, 358, 380);
  ctx.bezierCurveTo(364, 250, 420, 158, 512, 158);
  ctx.closePath();
};

const drawBust = (ctx: CanvasRenderingContext2D) => {
  // 大衣肩胸：和头画在同一张画布上，避免 2.5D 头 + 3D 身体的接缝。
  const coat = ctx.createLinearGradient(90, 1200, 934, 1600);
  coat.addColorStop(0, '#2b343c');
  coat.addColorStop(0.45, '#202830');
  coat.addColorStop(1, '#141b21');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(54, 1600);
  ctx.bezierCurveTo(78, 1280, 176, 1076, 352, 1012);
  ctx.bezierCurveTo(432, 990, 592, 990, 672, 1012);
  ctx.bezierCurveTo(848, 1076, 946, 1280, 970, 1600);
  ctx.closePath();
  ctx.fill();

  // 肩线暖边：与街道左侧主光一致。
  ctx.strokeStyle = 'rgba(255,214,170,0.20)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(96, 1510);
  ctx.bezierCurveTo(120, 1280, 216, 1086, 364, 1024);
  ctx.stroke();

  // 内搭深色高领。
  const inner = ctx.createLinearGradient(0, 1160, 0, 1600);
  inner.addColorStop(0, '#202a32');
  inner.addColorStop(1, '#0d1216');
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.moveTo(392, 1030);
  ctx.bezierCurveTo(400, 1220, 414, 1440, 420, 1600);
  ctx.lineTo(604, 1600);
  ctx.bezierCurveTo(610, 1440, 624, 1220, 632, 1030);
  ctx.closePath();
  ctx.fill();

  // 大衣翻领：左压右，低对比。
  const lapel = ctx.createLinearGradient(300, 1200, 460, 1560);
  lapel.addColorStop(0, '#38434c');
  lapel.addColorStop(1, '#1b232a');
  ctx.fillStyle = lapel;
  ctx.beginPath();
  ctx.moveTo(360, 1018);
  ctx.bezierCurveTo(430, 1050, 480, 1150, 492, 1260);
  ctx.bezierCurveTo(462, 1400, 438, 1530, 430, 1600);
  ctx.lineTo(286, 1600);
  ctx.bezierCurveTo(300, 1400, 326, 1180, 360, 1018);
  ctx.closePath();
  ctx.fill();

  const lapel2 = ctx.createLinearGradient(660, 1200, 520, 1560);
  lapel2.addColorStop(0, '#2d373f');
  lapel2.addColorStop(1, '#141b21');
  ctx.fillStyle = lapel2;
  ctx.beginPath();
  ctx.moveTo(664, 1018);
  ctx.bezierCurveTo(594, 1050, 544, 1150, 532, 1260);
  ctx.bezierCurveTo(562, 1400, 586, 1530, 594, 1600);
  ctx.lineTo(738, 1600);
  ctx.bezierCurveTo(724, 1400, 698, 1180, 664, 1018);
  ctx.closePath();
  ctx.fill();

  // 领口边缘的冷色反光。
  ctx.strokeStyle = 'rgba(150,176,198,0.24)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(360, 1020);
  ctx.bezierCurveTo(420, 1052, 462, 1138, 476, 1230);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(664, 1020);
  ctx.bezierCurveTo(604, 1052, 562, 1138, 548, 1230);
  ctx.stroke();
};

const drawHair = (ctx: CanvasRenderingContext2D) => {
  // 后层头发：短发，不是长 Bob；后颈只留一点发尾。
  ctx.fillStyle = '#191210';
  ctx.beginPath();
  ctx.moveTo(324, 548);
  ctx.bezierCurveTo(318, 300, 386, 152, 512, 132);
  ctx.bezierCurveTo(638, 152, 706, 300, 700, 548);
  ctx.bezierCurveTo(690, 650, 674, 722, 652, 748);
  ctx.bezierCurveTo(646, 700, 650, 620, 642, 548);
  ctx.bezierCurveTo(600, 520, 424, 520, 382, 548);
  ctx.bezierCurveTo(374, 620, 378, 700, 372, 748);
  ctx.bezierCurveTo(350, 722, 334, 650, 324, 548);
  ctx.closePath();
  ctx.fill();
  const hairRim = ctx.createLinearGradient(316, 200, 712, 720);
  hairRim.addColorStop(0, 'rgba(255,198,150,0.34)');
  hairRim.addColorStop(0.48, 'rgba(168,196,224,0.10)');
  hairRim.addColorStop(1, 'rgba(126,168,206,0.30)');
  ctx.strokeStyle = hairRim;
  ctx.lineWidth = 5;
  ctx.stroke();

  // 后脑的冷色反光，给头发一点体积。
  softEllipse(ctx, 650, 330, 120, 170, 'rgba(86,108,128,0.20)', 'rgba(86,108,128,0)', -0.35);

  // 侧分刘海：从左上分线扫到右侧太阳穴。
  ctx.fillStyle = '#211814';
  ctx.beginPath();
  ctx.moveTo(430, 260);
  ctx.bezierCurveTo(470, 210, 560, 210, 604, 246);
  ctx.bezierCurveTo(660, 292, 680, 372, 668, 430);
  ctx.bezierCurveTo(640, 400, 610, 372, 566, 356);
  ctx.bezierCurveTo(516, 338, 470, 312, 430, 260);
  ctx.closePath();
  ctx.fill();

  // 左侧鬓角/发脚。
  ctx.fillStyle = '#1b1411';
  ctx.beginPath();
  ctx.moveTo(360, 380);
  ctx.bezierCurveTo(344, 470, 344, 590, 356, 690);
  ctx.bezierCurveTo(374, 680, 388, 650, 392, 600);
  ctx.bezierCurveTo(392, 520, 388, 430, 360, 380);
  ctx.closePath();
  ctx.fill();

  // 右侧鬓角。
  ctx.fillStyle = '#1b1411';
  ctx.beginPath();
  ctx.moveTo(664, 380);
  ctx.bezierCurveTo(680, 470, 680, 590, 668, 690);
  ctx.bezierCurveTo(650, 680, 636, 650, 632, 600);
  ctx.bezierCurveTo(632, 520, 636, 430, 664, 380);
  ctx.closePath();
  ctx.fill();

  // 发丝：沿发流方向的细线，避免头发像一整块黑帽子。
  let seed = 0x1f2e3d;
  const rand = (): number => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 46; i += 1) {
    const t = rand();
    const x0 = 350 + t * 330;
    const y0 = 210 + rand() * 240;
    const x1 = x0 + 60 + rand() * 90;
    const y1 = y0 + 40 + rand() * 90;
    ctx.strokeStyle = `rgba(108,82,62,${0.10 + rand() * 0.16})`;
    ctx.lineWidth = 1.2 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 + 18, (y0 + y1) / 2, x1, y1);
    ctx.stroke();
  }
  ctx.restore();

  // 分线处一条很轻的暖边。
  ctx.strokeStyle = 'rgba(214,168,122,0.20)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(438, 262);
  ctx.bezierCurveTo(480, 224, 548, 212, 600, 240);
  ctx.stroke();
};

const drawNeck = (ctx: CanvasRenderingContext2D) => {
  const g = ctx.createLinearGradient(430, 820, 600, 1240);
  g.addColorStop(0, '#a87862');
  g.addColorStop(0.5, '#b9876e');
  g.addColorStop(1, '#8d5f4e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(444, 800);
  ctx.bezierCurveTo(438, 1020, 430, 1320, 424, 1600);
  ctx.lineTo(600, 1600);
  ctx.bezierCurveTo(594, 1320, 586, 1020, 580, 800);
  ctx.closePath();
  ctx.fill();

  // 下颌投影：脖子从下巴下面开始进入阴影，不是一根平柱子。
  softEllipse(ctx, 512, 842, 150, 76, 'rgba(58,32,24,0.62)', 'rgba(58,32,24,0)');
  // 脖子两侧收一点暗部。
  const side = ctx.createLinearGradient(430, 0, 594, 0);
  side.addColorStop(0, 'rgba(55,30,22,0.28)');
  side.addColorStop(0.3, 'rgba(55,30,22,0)');
  side.addColorStop(0.7, 'rgba(55,30,22,0)');
  side.addColorStop(1, 'rgba(55,30,22,0.26)');
  ctx.fillStyle = side;
  ctx.fillRect(420, 800, 190, 800);
};

const drawEar = (ctx: CanvasRenderingContext2D, side: 1 | -1) => {
  ctx.save();
  ctx.translate(512 + side * 140, 590);
  ctx.scale(0.82, 0.9);
  ctx.translate(-(512 + side * 140), -590);
  const x = 512 + side * 158;
  const g = ctx.createLinearGradient(x - 20, 520, x + 24, 610);
  g.addColorStop(0, '#c08f76');
  g.addColorStop(1, '#9a6a58');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, 558, 27, 54, side * 0.10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(95,58,46,0.42)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(x - side * 2, 562, 12, 32, side * 0.10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
};

const drawEye = (
  ctx: CanvasRenderingContext2D,
  side: 1 | -1,
  m: CloseupMotion,
  viewYaw: number,
) => {
  const turn = clamp(-viewYaw / 1.1, 0, 1);
  const cx = 512 + side * 80 - side * 8 * turn + m.eyeYaw * 4;
  const cy = 548;
  const w = 37;
  const open = clamp(m.eyeOpen * (1 - m.blink * 0.96), 0.03, 1.4);
  const h = 16 * open;
  const ix = cx + clamp(m.eyeYaw, -0.55, 0.55) * w * 1.35;
  const iy = cy + clamp(m.eyePitch, -0.35, 0.35) * 12;

  // 眼窝：很轻的暖褐，不让眼白浮在脸上。
  softEllipse(ctx, cx, cy + 2, w * 1.55, 28, 'rgba(92,52,38,0.20)', 'rgba(92,52,38,0)');

  if (open < 0.18) {
    // 闭眼：一条上眼睑线 + 很轻的下睫毛，不画黑块。
    ctx.strokeStyle = 'rgba(45,27,22,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - w, cy);
    ctx.quadraticCurveTo(cx, cy + 5, cx + w, cy - 1);
    ctx.stroke();
    return;
  }

  // 杏仁形眼白：眼角收尖，上缘被眼睑压住。
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w, cy + 1);
  ctx.bezierCurveTo(cx - w * 0.72, cy - h, cx - w * 0.18, cy - h * 1.06, cx, cy - h * 0.92);
  ctx.bezierCurveTo(cx + w * 0.22, cy - h * 0.94, cx + w * 0.74, cy - h * 0.6, cx + w, cy + 1);
  ctx.bezierCurveTo(cx + w * 0.72, cy + h * 0.62, cx + w * 0.22, cy + h * 0.82, cx, cy + h * 0.8);
  ctx.bezierCurveTo(cx - w * 0.24, cy + h * 0.78, cx - w * 0.72, cy + h * 0.5, cx - w, cy + 1);
  ctx.closePath();
  const sclera = ctx.createLinearGradient(0, cy - h, 0, cy + h);
  sclera.addColorStop(0, '#cfc3b4');
  sclera.addColorStop(0.55, '#e3d7c7');
  sclera.addColorStop(1, '#c8b8a6');
  ctx.fillStyle = sclera;
  ctx.fill();
  ctx.clip();

  // 虹膜：大小稳定，只移动位置；不因眨眼缩水。
  const irisR = Math.min(w * 0.62, 24);
  const iris = ctx.createRadialGradient(ix - 4, iy - 5, 2, ix, iy, irisR);
  iris.addColorStop(0, '#6b4b39');
  iris.addColorStop(0.55, '#402b21');
  iris.addColorStop(0.9, '#20130f');
  iris.addColorStop(1, '#120b08');
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,7,6,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(ix, iy, irisR * 0.94, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#080a0c';
  ctx.beginPath();
  ctx.arc(ix, iy, irisR * 0.36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,250,240,0.95)';
  ctx.beginPath();
  ctx.arc(ix - irisR * 0.3, iy - irisR * 0.34, irisR * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,250,240,0.4)';
  ctx.beginPath();
  ctx.arc(ix + irisR * 0.28, iy + irisR * 0.3, irisR * 0.07, 0, Math.PI * 2);
  ctx.fill();

  // 上眼睑投影。
  const lid = ctx.createLinearGradient(0, cy - h, 0, cy + h * 0.4);
  lid.addColorStop(0, 'rgba(42,24,18,0.55)');
  lid.addColorStop(0.55, 'rgba(42,24,18,0.06)');
  lid.addColorStop(1, 'rgba(42,24,18,0)');
  ctx.fillStyle = lid;
  ctx.fillRect(cx - w, cy - h * 1.2, w * 2, h * 1.7);
  ctx.restore();

  // 上睫毛线。
  ctx.strokeStyle = 'rgba(36,21,16,0.9)';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(cx - w, cy + 1);
  ctx.bezierCurveTo(cx - w * 0.7, cy - h * 1.02, cx - w * 0.15, cy - h * 1.12, cx, cy - h * 0.95);
  ctx.bezierCurveTo(cx + w * 0.24, cy - h * 0.96, cx + w * 0.72, cy - h * 0.62, cx + w, cy + 1);
  ctx.stroke();

  // 下眼睑：只在虹膜下方一点点，避免“眼白一圈”。
  ctx.strokeStyle = 'rgba(86,52,40,0.45)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.72, cy + h * 0.52);
  ctx.quadraticCurveTo(cx, cy + h * 0.92, cx + w * 0.74, cy + h * 0.55);
  ctx.stroke();
};

const drawBrow = (
  ctx: CanvasRenderingContext2D,
  side: 1 | -1,
  m: CloseupMotion,
) => {
  const x0 = 512 + side * 26;
  const x1 = 512 + side * 128;
  const y = 478 - m.browRaise * 24 + m.eyePitch * 16;
  const innerY = y + m.browAngle * 16;
  const outerY = y - m.browAngle * 9;
  ctx.save();
  ctx.strokeStyle = '#2b1d18';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, innerY);
  ctx.quadraticCurveTo(512 + side * 68, y - 7, x1, outerY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,82,64,0.45)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x0, innerY + 3);
  ctx.quadraticCurveTo(512 + side * 68, y - 2, x1, outerY + 3);
  ctx.stroke();
  ctx.restore();
};

const drawNose = (ctx: CanvasRenderingContext2D) => {
  // 鼻梁：只做左侧阴影和鼻头高光，避免一颗纽扣鼻子。
  ctx.strokeStyle = 'rgba(122,78,60,0.32)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(502, 566);
  ctx.bezierCurveTo(496, 604, 494, 632, 498, 652);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,224,198,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(516, 570);
  ctx.bezierCurveTo(520, 606, 520, 632, 516, 650);
  ctx.stroke();

  // 鼻头与鼻翼。
  const tip = ctx.createRadialGradient(512, 660, 2, 512, 660, 34);
  tip.addColorStop(0, 'rgba(255,220,194,0.42)');
  tip.addColorStop(0.6, 'rgba(190,130,104,0.16)');
  tip.addColorStop(1, 'rgba(190,130,104,0)');
  ctx.fillStyle = tip;
  ctx.beginPath();
  ctx.ellipse(512, 664, 28, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(76,38,30,0.42)';
  for (const side of [1, -1] as const) {
    ctx.beginPath();
    ctx.ellipse(512 + side * 17, 676, 5, 3, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(116,70,54,0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(486, 672);
  ctx.quadraticCurveTo(512, 686, 538, 672);
  ctx.stroke();
};

const drawMouth = (ctx: CanvasRenderingContext2D, m: CloseupMotion) => {
  const y = 726;
  const w = 58 * (1 - m.mouthPress * 0.10);
  const open = m.mouthOpen * 30 + m.jawOpen * 16;
  const corner = m.mouthCorner * 11;
  const upper = y - 3 - open * 0.15;
  const lower = y + 8 + open;

  if (open > 4) {
    ctx.fillStyle = '#2a1515';
    ctx.beginPath();
    ctx.moveTo(512 - w, y + corner);
    ctx.bezierCurveTo(512 - w * 0.4, y - 8, 512 + w * 0.4, y - 8, 512 + w, y + corner);
    ctx.bezierCurveTo(512 + w * 0.55, y + open + 8, 512 - w * 0.55, y + open + 8, 512 - w, y + corner);
    ctx.closePath();
    ctx.fill();
    // 上排牙的暗边，不画完整牙齿。
    ctx.fillStyle = 'rgba(226,210,190,0.30)';
    ctx.beginPath();
    ctx.ellipse(512, y + 2, w * 0.62, Math.min(5, open * 0.28), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 上唇。
  ctx.fillStyle = '#9b5d55';
  ctx.beginPath();
  ctx.moveTo(512 - w, y + corner);
  ctx.bezierCurveTo(512 - w * 0.55, upper - 6, 512 - w * 0.18, upper - 2, 512, upper + 1);
  ctx.bezierCurveTo(512 + w * 0.18, upper - 2, 512 + w * 0.55, upper - 6, 512 + w, y + corner);
  ctx.bezierCurveTo(512 + w * 0.45, upper + 8, 512 - w * 0.45, upper + 8, 512 - w, y + corner);
  ctx.closePath();
  ctx.fill();

  // 下唇。
  const lip = ctx.createLinearGradient(0, lower - 4, 0, lower + 14);
  lip.addColorStop(0, '#ad6c60');
  lip.addColorStop(1, '#7e4842');
  ctx.fillStyle = lip;
  ctx.beginPath();
  ctx.moveTo(512 - w * 0.92, y + corner + 2);
  ctx.bezierCurveTo(512 - w * 0.45, lower + 6, 512 + w * 0.45, lower + 6, 512 + w * 0.92, y + corner + 2);
  ctx.bezierCurveTo(512 + w * 0.4, lower + 14, 512 - w * 0.4, lower + 14, 512 - w * 0.92, y + corner + 2);
  ctx.closePath();
  ctx.fill();

  // 唇缝。
  ctx.strokeStyle = 'rgba(60,28,24,0.65)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(512 - w * 0.9, y + corner);
  ctx.quadraticCurveTo(512, y + corner + 2, 512 + w * 0.9, y + corner);
  ctx.stroke();
};

const drawPortrait = (ctx: CanvasRenderingContext2D, m: CloseupMotion, viewYaw: number) => {
  ctx.clearRect(0, 0, W, H);
  const turn = clamp(-viewYaw / 1.1, 0, 1);
  const emphasis = Math.pow(turn, 1.6);
  const sx = 1 - 0.30 * emphasis;
  const cx = 512 + viewYaw * 140;

  ctx.save();
  ctx.translate(cx, 0);
  ctx.scale(sx, 1);
  ctx.translate(-512, 0);

  // 把基础画稿压短、加宽：脸从 300×666 变成约 344×530，
  // 接近 6.9 头身角色的近景比例，不再是长蛋脸。
  ctx.translate(512, 780);
  ctx.scale(1.15, 0.80);
  ctx.translate(-512, -780);

  drawHair(ctx);
  drawNeck(ctx);
  softEllipse(ctx, 512, 800, 72, 30, 'rgba(46,26,18,0.42)', 'rgba(46,26,18,0)', 0.05);
  softEllipse(ctx, 512, 828, 58, 22, 'rgba(46,26,18,0.22)', 'rgba(46,26,18,0)', 0.05);
  drawBust(ctx);

  // 高领口：压住脖子下缘，让头不是直接插在肩上。
  ctx.fillStyle = '#151c22';
  ctx.beginPath();
  ctx.moveTo(404, 1060);
  ctx.bezierCurveTo(404, 972, 444, 924, 512, 920);
  ctx.bezierCurveTo(580, 924, 620, 972, 620, 1060);
  ctx.bezierCurveTo(600, 1082, 424, 1082, 404, 1060);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(126,148,166,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(414, 1010);
  ctx.bezierCurveTo(430, 962, 466, 936, 512, 934);
  ctx.bezierCurveTo(558, 936, 594, 962, 610, 1010);
  ctx.stroke();

  drawEar(ctx, 1);
  drawEar(ctx, -1);

  // 脸。
  facePath(ctx);
  const skin = ctx.createLinearGradient(340, 180, 700, 820);
  skin.addColorStop(0, '#d8aa8d');
  skin.addColorStop(0.38, '#c99a80');
  skin.addColorStop(0.72, '#b8846c');
  skin.addColorStop(1, '#9f6d59');
  ctx.fillStyle = skin;
  ctx.fill();

  // 结构阴影：太阳穴、颧骨下、下颌、下巴。
  facePath(ctx);
  ctx.save();
  ctx.clip();
  softEllipse(ctx, 358, 470, 70, 150, 'rgba(110,66,50,0.24)', 'rgba(110,66,50,0)', -0.1);
  softEllipse(ctx, 666, 470, 70, 150, 'rgba(92,54,42,0.20)', 'rgba(92,54,42,0)', 0.1);
  softEllipse(ctx, 430, 700, 80, 90, 'rgba(120,74,56,0.18)', 'rgba(120,74,56,0)', 0.2);
  softEllipse(ctx, 594, 700, 80, 90, 'rgba(120,74,56,0.16)', 'rgba(120,74,56,0)', -0.2);
  softEllipse(ctx, 512, 812, 74, 35, 'rgba(105,62,46,0.20)', 'rgba(105,62,46,0)');
  // 主光：左上暖，右下冷。
  const key = ctx.createLinearGradient(280, 200, 760, 860);
  key.addColorStop(0, 'rgba(255,228,200,0.18)');
  key.addColorStop(0.5, 'rgba(255,228,200,0.02)');
  key.addColorStop(1, 'rgba(30,48,66,0.24)');
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, W, H);
  softEllipse(ctx, 676, 600, 92, 230, 'rgba(45,30,25,0.28)', 'rgba(45,30,25,0)', 0.12);
  softEllipse(ctx, 636, 700, 78, 120, 'rgba(58,36,28,0.24)', 'rgba(58,36,28,0)', -0.25);
  softEllipse(ctx, 420, 500, 74, 150, 'rgba(255,226,196,0.16)', 'rgba(255,226,196,0)', -0.2);
  ctx.restore();

  // 发际线/前额发盖：压住额头顶部，避免“光头+两条鬓角”。
  ctx.fillStyle = '#241a16';
  ctx.beginPath();
  ctx.moveTo(310, 470);
  ctx.bezierCurveTo(304, 260, 386, 112, 512, 98);
  ctx.bezierCurveTo(638, 112, 720, 260, 714, 470);
  ctx.bezierCurveTo(660, 398, 620, 360, 566, 338);
  ctx.bezierCurveTo(520, 320, 474, 348, 432, 388);
  ctx.bezierCurveTo(390, 420, 354, 440, 330, 440);
  ctx.closePath();
  ctx.fill();

  // 右侧侧分刘海，压到太阳穴。
  ctx.fillStyle = '#211814';
  ctx.beginPath();
  ctx.moveTo(556, 330);
  ctx.bezierCurveTo(612, 346, 660, 390, 686, 450);
  ctx.bezierCurveTo(650, 430, 614, 414, 578, 402);
  ctx.bezierCurveTo(556, 380, 550, 352, 556, 330);
  ctx.closePath();
  ctx.fill();

  // 发盖上的暖色发丝：让头发有棕黑层次，不是纯黑头盔。
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 26; i += 1) {
    const t = i / 26;
    const x = 330 + t * 350 + Math.sin(i * 2.1) * 8;
    const y = 190 + Math.sin(i * 1.7) * 60 + t * 40;
    ctx.strokeStyle = `rgba(128,94,66,${0.12 + (i % 5) * 0.035})`;
    ctx.lineWidth = 1.4 + (i % 3) * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 34, y + 8, x + 58, y + 34);
    ctx.stroke();
  }
  ctx.restore();

  drawBrow(ctx, 1, m);
  drawBrow(ctx, -1, m);
  drawEye(ctx, 1, m, viewYaw);
  drawEye(ctx, -1, m, viewYaw);
  drawNose(ctx);
  drawMouth(ctx, m);

  // 眼下的很轻的疲惫/情绪阴影，让紧张时不只靠缩小眼睛。
  softEllipse(ctx, 444, 590, 42, 18, 'rgba(92,54,40,0.14)', 'rgba(92,54,40,0)');
  softEllipse(ctx, 580, 590, 42, 18, 'rgba(92,54,40,0.14)', 'rgba(92,54,40,0)');

  ctx.restore();

  // 颈根融进领口的暗部（领口本身是 3D 的，这里只做一层空气阴影）。
  const collar = ctx.createLinearGradient(0, 1160, 0, 1280);
  collar.addColorStop(0, 'rgba(8,12,15,0)');
  collar.addColorStop(1, 'rgba(8,12,15,0.55)');
  ctx.fillStyle = collar;
  ctx.fillRect(380, 1160, 300, 120);
};

export const usePortraitTexture = (motion: CloseupMotion, viewYaw: number) =>
  useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('VISUAL-08 portrait has no 2d context');
    drawPortrait(ctx, motion, viewYaw);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, [motion, viewYaw]);

export const CloseupPortrait = ({
  motion,
  viewYaw = 0,
}: {
  motion: CloseupMotion;
  viewYaw?: number;
}) => {
  const texture = usePortraitTexture(motion, viewYaw);
  return (
    <mesh>
      <planeGeometry args={[0.416, 0.65]} />
      <meshBasicMaterial map={texture} transparent alphaTest={0.01} side={2} />
    </mesh>
  );
};
