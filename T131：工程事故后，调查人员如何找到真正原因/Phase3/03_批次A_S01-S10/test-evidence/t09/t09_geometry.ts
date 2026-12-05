/**
 * T09 · S07 几何与锚点核对（源码级，不渲染）
 *
 * 做法：
 * 1) 从 `src/scenes/ScaleCalibration.tsx` 文本中取出相机常量与标尺间距（不引入 JSX）；
 * 2) 用 T01 的 B0 模块（`gusset-b0.ts`）做投影，核对板边、标尺、刻度的设计坐标；
 * 3) 核对旧 S07 实现与旧文案已从 `MeasureSteps.tsx` 移除。
 *
 * 运行（工程根目录）：
 *   node --experimental-strip-types test-evidence/t09/t09_geometry.ts
 */

import { readFileSync } from "node:fs";
import { ANCHORS, FREE_EDGE, Q0, projectB0 } from "../../src/components/gusset-b0.ts";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const src = read("../../src/scenes/ScaleCalibration.tsx");
const steps = read("../../src/scenes/MeasureSteps.tsx");

const num = (re: RegExp) => {
  const m = src.match(re);
  if (!m) throw new Error(`源码中找不到常量：${re}`);
  return Number(m[1]);
};

const CAM_START = {
  scale: num(/CAM_START: Camera = \{ scale: ([\d.]+)/),
  anchorScreen: {
    x: num(/CAM_START[\s\S]*?anchorScreen: \{ x: ([\d.]+)/),
    y: num(/CAM_START[\s\S]*?anchorScreen: \{ x: [\d.]+, y: ([\d.]+)/),
  },
};
const CAM_END = {
  scale: num(/CAM_END: Camera = \{ scale: ([\d.]+)/),
  anchorScreen: {
    x: num(/CAM_END[\s\S]*?anchorScreen: \{ x: ([\d.]+)/),
    y: num(/CAM_END[\s\S]*?anchorScreen: \{ x: [\d.]+, y: ([\d.]+)/),
  },
};
const RULER_GAP = num(/export const RULER_GAP = ([\d.]+)/);
const TICKS = num(/export const TICKS = ([\d]+)/);
const VIEW = {
  x0: num(/export const VIEW = \{ x0: ([\d.]+)/),
  fadeTo: num(/export const VIEW = \{ x0: [\d.]+, fadeTo: ([\d.]+)/),
};

const r2 = (n: number) => Math.round(n * 100) / 100;

const start = { scale: CAM_START.scale, anchorScreen: CAM_START.anchorScreen };
const end = { scale: CAM_END.scale, anchorScreen: CAM_END.anchorScreen };

const edgeTopStart = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y0 }, start);
const edgeBotStart = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y1 }, start);
const edgeTopEnd = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y0 }, end);
const edgeBotEnd = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y1 }, end);

const spanStart = r2(edgeBotStart.y - edgeTopStart.y);
const spanEnd = r2(edgeBotEnd.y - edgeTopEnd.y);
const rulerXEnd = r2(edgeTopEnd.x + RULER_GAP);
const tickStep = r2(spanEnd / (TICKS - 1));

const checks: Array<{ id: string; item: string; expect: string; actual: string; ok: boolean }> = [];
const add = (id: string, item: string, expect: string, actual: string, ok: boolean) =>
  checks.push({ id, item, expect, actual, ok });

add("G1", "首帧倍率", "1.10 ±0.01", start.scale.toFixed(3), Math.abs(start.scale - 1.1) <= 0.01);
add(
  "G2",
  "首帧 P2 屏幕位置",
  "(1060,580) ±2px",
  `(${start.anchorScreen.x},${start.anchorScreen.y})`,
  Math.abs(start.anchorScreen.x - 1060) <= 2 && Math.abs(start.anchorScreen.y - 580) <= 2
);
add("G3", "末帧倍率", "1.55 ±0.01", end.scale.toFixed(3), Math.abs(end.scale - 1.55) <= 0.01);
add(
  "G4",
  "末帧 P2 屏幕位置（S08 承接）",
  "(860,540) ±2px",
  `(${end.anchorScreen.x},${end.anchorScreen.y})`,
  Math.abs(end.anchorScreen.x - 860) <= 2 && Math.abs(end.anchorScreen.y - 540) <= 2
);
add(
  "G5",
  "被测自由边 = Q0 的 B→C 边",
  "x=760, y=280–580",
  `x=${FREE_EDGE.x}, y=${FREE_EDGE.y0}–${FREE_EDGE.y1}`,
  FREE_EDGE.x === Q0.B.x && FREE_EDGE.x === Q0.C.x && FREE_EDGE.y0 === Q0.B.y && FREE_EDGE.y1 === Q0.C.y
);
add(
  "G6",
  "末帧板边屏幕位置（竖直）",
  "x=860，y=307.5–772.5",
  `x=${r2(edgeTopEnd.x)}，y=${r2(edgeTopEnd.y)}–${r2(edgeBotEnd.y)}`,
  Math.abs(edgeTopEnd.x - 860) <= 0.01 && Math.abs(edgeTopEnd.y - 307.5) <= 0.5 && Math.abs(edgeBotEnd.y - 772.5) <= 0.5
);
add("G7", "首帧板边跨度量程", "330px（300×1.10）", `${spanStart}px`, Math.abs(spanStart - 330) <= 1);
add("G8", "末帧跨度量程", "465px（300×1.55）", `${spanEnd}px`, Math.abs(spanEnd - 465) <= 1);
add("G9", "标尺 x（末帧）", "912（板边 +52）", `${rulerXEnd}`, Math.abs(rulerXEnd - 912) <= 1);
add("G10", "标尺与板边间距", "52px ±4", `${r2(rulerXEnd - edgeTopEnd.x)}px`, Math.abs(rulerXEnd - edgeTopEnd.x - 52) <= 4);
add("G11", "刻度档数", "11", `${TICKS}`, TICKS === 11);
add("G12", "刻度等距", "46.5px ±1", `${tickStep}px`, Math.abs(tickStep - 46.5) <= 1);
add(
  "G13",
  "P3 在末帧的屏幕位置（S08 起手用）",
  "(860,772.5)",
  `(${r2(edgeBotEnd.x)},${r2(edgeBotEnd.y)})`,
  Math.abs(edgeBotEnd.x - 860) <= 0.5 && Math.abs(edgeBotEnd.y - 772.5) <= 0.5
);
add(
  "G14",
  "P2 锚点 B0 坐标",
  "(760,430)",
  `(${ANCHORS.P2.x},${ANCHORS.P2.y})`,
  ANCHORS.P2.x === 760 && ANCHORS.P2.y === 430
);
add(
  "G15",
  "取景窗左界（板面可见起点）",
  "560（方案 V1.5 可视窗 x=560–1160）",
  `${VIEW.x0} → ${VIEW.fadeTo} 淡入`,
  Math.abs(VIEW.x0 - 560) <= 1 && VIEW.fadeTo > VIEW.x0 && VIEW.fadeTo < 860
);
add(
  "G16",
  "末帧板面可见宽度（不得整板入画）",
  "≤330px（板面全宽 552px）",
  `${r2(edgeTopEnd.x - Math.max(VIEW.x0, edgeTopEnd.x + (404 - 760) * 1.55))}px`,
  edgeTopEnd.x - Math.max(VIEW.x0, edgeTopEnd.x + (404 - 760) * 1.55) <= 330
);

// 旧实现与旧文案清除
const legacy = ["数值暂不展示", "标定对象已确认", "ScaleBar", "数值待定", "标定对象尚未定案", "½ in", "0.5 in"];
for (const k of legacy) {
  const inSteps = steps.includes(k);
  const inScene = src.includes(k);
  add(
    `L-${k}`,
    `旧文案/旧组件「${k}」不再出现`,
    "0 命中",
    `MeasureSteps:${inSteps ? "有" : "无"} / ScaleCalibration:${inScene ? "有" : "无"}`,
    !inSteps && !inScene
  );
}

const pass = checks.every((c) => c.ok);
const out = {
  generated_at: new Date().toISOString(),
  source: "../../src/scenes/ScaleCalibration.tsx",
  cam_start: start,
  cam_end: end,
  derived: {
    edge_top_start: { x: r2(edgeTopStart.x), y: r2(edgeTopStart.y) },
    edge_bot_start: { x: r2(edgeBotStart.x), y: r2(edgeBotStart.y) },
    edge_top_end: { x: r2(edgeTopEnd.x), y: r2(edgeTopEnd.y) },
    edge_bot_end: { x: r2(edgeBotEnd.x), y: r2(edgeBotEnd.y) },
    span_start: spanStart,
    span_end: spanEnd,
    ruler_x_end: rulerXEnd,
    tick_step: tickStep,
  },
  checks,
  all_pass: pass,
};

const fs = await import("node:fs");
const path = await import("node:path");
const { fileURLToPath } = await import("node:url");
const dir = path.dirname(fileURLToPath(import.meta.url));
fs.writeFileSync(path.join(dir, "t09_geometry_output.json"), JSON.stringify(out, null, 2) + "\n", "utf8");

const md: string[] = [];
md.push("# T09 · S07 几何与锚点核对（源码级）");
md.push("");
md.push(`- 源码：\`src/scenes/ScaleCalibration.tsx\``);
md.push(`- 相机起点：\`C(${start.scale}; P2@(${start.anchorScreen.x},${start.anchorScreen.y}))\``);
md.push(`- 相机终点：\`C(${end.scale}; P2@(${end.anchorScreen.x},${end.anchorScreen.y}))\``);
md.push(`- 末帧板边：x=${r2(edgeTopEnd.x)}，y=${r2(edgeTopEnd.y)}–${r2(edgeBotEnd.y)}（${spanEnd}px）`);
md.push("");
md.push("| # | 检查项 | 期望 | 实测 | 结果 |");
md.push("|---|---|---|---|---|");
for (const c of checks) md.push(`| ${c.id} | ${c.item} | ${c.expect} | ${c.actual} | ${c.ok ? "通过" : "不通过"} |`);
md.push("");
md.push(`**总体：${pass ? "全部通过" : "存在不通过项"}**`);
md.push("");
fs.writeFileSync(path.join(dir, "t09_geometry_output.md"), md.join("\n"), "utf8");

for (const c of checks) console.log(`${c.id.padEnd(12)} ${c.ok ? "PASS" : "FAIL"}  ${c.item} → ${c.actual}`);
console.log("all_pass:", pass);
if (!pass) process.exitCode = 1;
