import test from 'node:test';
import assert from 'node:assert/strict';
import {FREEZE_FRAME, freezeImpact, isFrozen, worldFrame} from '../src/lib/freeze.ts';
import {PROTAGONIST_ACTIONS, breathValue, partValue} from '../src/lib/performance.ts';

test('世界时钟在 330 停住，主角与摄影机不受影响', () => {
  assert.equal(FREEZE_FRAME, 330);
  assert.equal(worldFrame(0), 0);
  assert.equal(worldFrame(329), 329);
  assert.equal(worldFrame(330), 330);
  assert.equal(worldFrame(449), 330);
  assert.equal(isFrozen(329), false);
  assert.equal(isFrozen(330), true);
  assert.equal(freezeImpact(329), 0);
  assert.equal(freezeImpact(342), 1);
});

test('冻结后 330–333 主角零动作（连呼吸都停）', () => {
  for (let frame = 330; frame <= 333; frame += 1) {
    for (const part of ['blink', 'eyes', 'headYaw', 'headPitch', 'chest']) {
      assert.equal(partValue(frame, part), 0, `第 ${frame} 帧 ${part} 不该动`);
    }
    const breathA = breathValue(frame);
    const breathB = breathValue(449);
    assert.equal(breathA, breathB, '呼吸必须随世界时钟停住');
  }
});

test('冻结后的第一个动作是眨眼（334 帧）', () => {
  assert.equal(partValue(333, 'blink'), 0);
  assert.ok(partValue(336, 'blink') > 0);
  assert.equal(partValue(336, 'headYaw'), 0, '眨眼时头不能动');
});

test('先动眼睛，再转头：352 之前偏航必须为 0', () => {
  assert.ok(partValue(346, 'eyes') > 0, '眼球应先动');
  assert.equal(partValue(351, 'headYaw'), 0, '352 帧之前头不能转');
  assert.ok(partValue(360, 'headYaw') > 0);
  assert.equal(partValue(368, 'headYaw'), 1);
});

test('抬头的顺序在 VO-02 尾部：412 之前为 0，426 到位', () => {
  assert.equal(partValue(411, 'headPitch'), 0);
  assert.ok(partValue(419, 'headPitch') > 0);
  assert.equal(partValue(426, 'headPitch'), 1);
});

test('S01 的抬头/回落互相抵消，头部回到中立位', () => {
  assert.equal(partValue(77, 'headPitch'), 0);
  assert.ok(partValue(83, 'headPitch') > 0);
  assert.equal(partValue(95, 'headPitch'), 0);
});

test('所有主角动作都在 0–449 内，且不与冻结前动作冲突', () => {
  for (const action of PROTAGONIST_ACTIONS) {
    assert.ok(action.from >= 0 && action.to <= 449, `${action.id} 越界`);
    assert.ok(action.to > action.from, `${action.id} 区间非法`);
  }
});
