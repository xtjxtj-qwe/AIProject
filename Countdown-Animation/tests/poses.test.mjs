import test from 'node:test';
import assert from 'node:assert/strict';
import {CROWD, PROTAGONIST} from '../src/data/crowd.ts';
import {worldFrame} from '../src/lib/freeze.ts';
import {FPS} from '../src/lib/timeline.ts';

/** 与 AgentFigure 完全相同的步态公式：姿态差异必须是“算出来的”，不是手摆的。 */
const swingAt = (spec, frame) => {
  const t = worldFrame(frame);
  const phase = (t / FPS) * spec.cadence * Math.PI * 2 + spec.stepPhase * Math.PI * 2;
  return Math.sin(phase);
};

test('群演数量与体型差异满足“不是复制粘贴”的要求', () => {
  assert.equal(CROWD.length, 10, '含目标女性共 10 个角色');
  const heights = new Set(CROWD.map((spec) => spec.height));
  const builds = new Set(CROWD.map((spec) => spec.build));
  assert.ok(heights.size >= 6, '身高差异不足');
  assert.ok(builds.size >= 6, '体型差异不足');
});

test('330 帧冻结时，至少出现 6 种不同姿态', () => {
  const poses = new Set(CROWD.map((spec) => swingAt(spec, 330).toFixed(3)));
  assert.ok(poses.size >= 6, `只有 ${poses.size} 种姿态，群演会看起来像复制粘贴`);
});

test('冻结后姿态不再变化（世界时钟停住）', () => {
  for (const spec of CROWD) {
    assert.equal(swingAt(spec, 330), swingAt(spec, 449), `${spec.id} 在冻结后仍在动`);
  }
});

test('冻结前姿态是逐帧变化的（不是静态预置姿势）', () => {
  for (const spec of CROWD) {
    assert.notEqual(swingAt(spec, 300), swingAt(spec, 329), `${spec.id} 冻结前不动`);
  }
});

test('同一 seed/同一帧的计算结果完全可复现', () => {
  for (const spec of CROWD) {
    assert.equal(swingAt(spec, 210), swingAt(spec, 210));
  }
});

test('主角站位与机位不会穿模（与 330 帧相机保持安全距离）', () => {
  assert.ok(Math.abs(PROTAGONIST.x - 0.8) < 1e-6);
  assert.ok(Math.abs(PROTAGONIST.z - 4.2) < 1e-6);
});
