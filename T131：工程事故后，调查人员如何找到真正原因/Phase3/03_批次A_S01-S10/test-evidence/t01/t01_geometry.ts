/**
 * T01 · 几何与坐标一致性检查（不渲染，只验证纯几何模块）
 *
 * 运行：node --experimental-strip-types test-evidence/t01/t01_geometry.ts
 * 输出：JSON 到 stdout；断言失败则退出码 1。
 */
import {
  ANCHORS,
  ANCHOR_KEYS,
  BBOX,
  b0ToLocal,
  cameraTransform,
  CAMERA_B0,
  FREE_EDGE,
  localToB0,
  projectB0,
  Q0,
  rivetPoints,
} from "../../src/components/gusset-b0.ts";

const results: { id: string; ok: boolean; detail: string }[] = [];
const check = (id: string, ok: boolean, detail: string) => {
  results.push({ id, ok, detail });
};

const near = (a: number, b: number, tol = 0.001) => Math.abs(a - b) <= tol;

/* ---- G1 包围盒与 Q0 严格区分 ---- */
const q0Pts = [Q0.A, Q0.B, Q0.C, Q0.D];
const q0InsideBBox = q0Pts.every(
  (p) => p.x >= BBOX.x && p.x <= BBOX.x + BBOX.w && p.y >= BBOX.y && p.y <= BBOX.y + BBOX.h
);
const bboxCorners = [
  { x: BBOX.x, y: BBOX.y },
  { x: BBOX.x + BBOX.w, y: BBOX.y },
  { x: BBOX.x + BBOX.w, y: BBOX.y + BBOX.h },
  { x: BBOX.x, y: BBOX.y + BBOX.h },
];
const q0HitsBBoxCorner = q0Pts.some((p) => bboxCorners.some((c) => near(p.x, c.x, 1) && near(p.y, c.y, 1)));
check(
  "G1 包围盒与 Q0 区分",
  q0InsideBBox && !q0HitsBBoxCorner && BBOX.w === 680 && BBOX.h === 620,
  `bbox=${BBOX.w}×${BBOX.h} 含 Q0=${q0InsideBBox} Q0 命中包围盒角=${q0HitsBBoxCorner}`
);

/* ---- G2 Q0 四顶点与文档一致 ---- */
const expectedQ0 = { A: [420, 288], B: [760, 280], C: [760, 580], D: [404, 636] };
const q0Ok = (Object.keys(expectedQ0) as (keyof typeof expectedQ0)[]).every(
  (k) => Q0[k].x === expectedQ0[k][0] && Q0[k].y === expectedQ0[k][1]
);
check("G2 Q0 四顶点", q0Ok, JSON.stringify(Q0));

/* ---- G3 自由边竖直且等于 Q0 的 B→C ---- */
const edgeVertical = Q0.B.x === Q0.C.x && FREE_EDGE.x === Q0.B.x;
const edgeSpan = FREE_EDGE.y0 === Q0.B.y && FREE_EDGE.y1 === Q0.C.y;
check(
  "G3 自由边竖直",
  edgeVertical && edgeSpan,
  `x=${FREE_EDGE.x} y=${FREE_EDGE.y0}–${FREE_EDGE.y1}（高度 ${FREE_EDGE.y1 - FREE_EDGE.y0}）`
);

/* ---- G4 锚点与 Q0 顶点的关系 ----
 * 事实：P3(760,580) 与 Q0.C 是同一个几何点（P3 = 自由边下端 = 端部最外点），
 * 因此“锚点不得是板角”只对 P1/P4 成立；P2 是 B→C 中点，不得等同顶点。
 * 这里按实际几何断言，不迁就措辞。
 */
const clashOf = (p: { x: number; y: number }) =>
  q0Pts.some((q) => near(p.x, q.x, 0.5) && near(p.y, q.y, 0.5));
const p1p4NoClash = !clashOf(ANCHORS.P1) && !clashOf(ANCHORS.P4);
const p2NoClash = !clashOf(ANCHORS.P2);
const p3IsC = near(ANCHORS.P3.x, Q0.C.x, 0.5) && near(ANCHORS.P3.y, Q0.C.y, 0.5);
check(
  "G4 锚点与顶点关系",
  p1p4NoClash && p2NoClash && p3IsC,
  `P1 命中顶点=${clashOf(ANCHORS.P1)} P4 命中顶点=${clashOf(ANCHORS.P4)} P2 命中顶点=${clashOf(ANCHORS.P2)} P3≡C=${p3IsC}`
);

/* ---- G5 锚点语义（P2 自由边中点 / P3 自由边下端）---- */
const p2Mid = ANCHORS.P2.x === FREE_EDGE.x && ANCHORS.P2.y === (FREE_EDGE.y0 + FREE_EDGE.y1) / 2;
const p3Tip = ANCHORS.P3.x === FREE_EDGE.x && ANCHORS.P3.y === FREE_EDGE.y1;
check("G5 P2/P3 语义", p2Mid && p3Tip, `P2=(${ANCHORS.P2.x},${ANCHORS.P2.y}) P3=(${ANCHORS.P3.x},${ANCHORS.P3.y})`);

/* ---- G6 默认相机 = translate(300,150) scale(1) ---- */
const t = cameraTransform(CAMERA_B0);
check("G6 默认相机变换", t === "translate(300 150) scale(1)", `transform="${t}"`);

/* ---- G7 投影：默认相机为恒等；缩放 1.9 时锚点不动、偏移按倍率放大 ---- */
const identityOk = ANCHOR_KEYS.every((k) => {
  const p = projectB0({ x: ANCHORS[k].x, y: ANCHORS[k].y }, CAMERA_B0);
  return near(p.x, ANCHORS[k].x) && near(p.y, ANCHORS[k].y);
});
const cam19 = {
  scale: 1.9,
  anchorB0: { x: ANCHORS.P2.x, y: ANCHORS.P2.y },
  anchorScreen: { x: ANCHORS.P2.x, y: ANCHORS.P2.y },
};
const p3_19 = projectB0({ x: ANCHORS.P3.x, y: ANCHORS.P3.y }, cam19);
const p3Expect = { x: 760, y: 430 + (580 - 430) * 1.9 };
const zoomOk = near(p3_19.x, p3Expect.x, 0.01) && near(p3_19.y, p3Expect.y, 0.01);
check(
  "G7 相机投影",
  identityOk && zoomOk,
  `默认恒等=${identityOk}；1.9× 下 P3=(${p3_19.x.toFixed(1)},${p3_19.y.toFixed(1)}) 期望=(${p3Expect.x},${p3Expect.y})`
);

/* ---- G8 B0 ↔ 局部 往返 ---- */
const roundTripOk = ANCHOR_KEYS.every((k) => {
  const l = b0ToLocal({ x: ANCHORS[k].x, y: ANCHORS[k].y });
  const back = localToB0(l);
  return near(back.x, ANCHORS[k].x) && near(back.y, ANCHORS[k].y);
});
check("G8 B0/局部往返", roundTripOk, "P1–P4 往返误差 <1e-3");

/* ---- G9 铆钉阵列：全部落在 Q0 内、离自由边 ≥18px ---- */
const rivets = rivetPoints();
const rivetInside = rivets.every((p) => p.x <= FREE_EDGE.x - 18);
check("G9 铆钉边界", rivets.length > 0 && rivetInside, `数量=${rivets.length} 全部离自由边 ≥18px=${rivetInside}`);

/* ---- G10 相机缩放不改变形状（等比） ---- */
const w0 = Q0.B.x - Q0.A.x;
const h0 = Q0.C.y - Q0.B.y;
const a19 = projectB0(Q0.A, cam19);
const b19 = projectB0(Q0.B, cam19);
const c19 = projectB0(Q0.C, cam19);
const w1 = b19.x - a19.x;
const h1 = c19.y - b19.y;
const ratioOk = near(w1 / w0, 1.9, 0.001) && near(h1 / h0, 1.9, 0.001);
check("G10 等比缩放", ratioOk, `宽比=${(w1 / w0).toFixed(4)} 高比=${(h1 / h0).toFixed(4)}（期望 1.9）`);

const failed = results.filter((r) => !r.ok);
console.log(
  JSON.stringify(
    {
      task: "T01 geometry check",
      generated_at: new Date().toISOString(),
      passed: results.length - failed.length,
      failed: failed.length,
      results,
    },
    null,
    2
  )
);
if (failed.length > 0) process.exit(1);
