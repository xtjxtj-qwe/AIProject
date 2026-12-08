import test from 'node:test';
import assert from 'node:assert/strict';
import {CHARACTER_ASSETS, getCharacterAsset} from '../src/characters/types.ts';
import {motionIsFrozen, sampleCharacterMotion} from '../src/characters/performance.ts';

const motionKeys = ['rootY', 'chestPitch', 'headYaw', 'headPitch', 'eyeShift', 'blink', 'armL', 'armR', 'legL', 'legR'];

test('角色注册表包含主角、目标女性和 3 类可区分群演', () => {
  assert.equal(CHARACTER_ASSETS.length, 5);
  assert.deepEqual(
    CHARACTER_ASSETS.map((asset) => asset.id).sort(),
    ['extra-a', 'extra-b', 'extra-c', 'protagonist', 'target'],
  );
  const silhouettes = new Set(
    CHARACTER_ASSETS.filter((asset) => asset.id.startsWith('extra')).map(
      (asset) => `${asset.hair}/${asset.outfit}/${asset.accessory}`,
    ),
  );
  assert.equal(silhouettes.size, 3, '3 类群演必须有不同剪影组合');
});

test('主角 330–333 完全零动作，334 起才有眨眼', () => {
  const asset = getCharacterAsset('protagonist');
  const at330 = sampleCharacterMotion(asset, 330);
  const at333 = sampleCharacterMotion(asset, 333);
  for (const key of motionKeys) {
    assert.equal(at330[key], at333[key], `330→333 的 ${key} 不该变化`);
  }
  assert.equal(sampleCharacterMotion(asset, 334).blink, 0, '334 是眨眼起点，闭合量为 0');
  assert.ok(sampleCharacterMotion(asset, 336).blink > 0, '336 应处于眨眼过程中');
  assert.equal(sampleCharacterMotion(asset, 330).rootY, 0, '主角冻结后不得位移');
});

test('目标女性与群演在 330 之后完全冻结，330/449 姿态逐值相等', () => {
  for (const asset of CHARACTER_ASSETS.filter((item) => item.performanceProfile === 'pedestrian')) {
    const at330 = sampleCharacterMotion(asset, 330, {stepPhase: 0.3, cadence: 1.4});
    const at449 = sampleCharacterMotion(asset, 449, {stepPhase: 0.3, cadence: 1.4});
    for (const key of motionKeys) {
      assert.equal(at330[key], at449[key], `${asset.id} 的 ${key} 在冻结后仍在动`);
    }
  }
});

test('目标女性 330 帧眼睛是睁开的，且冻结前确有眨眼', () => {
  const asset = getCharacterAsset('target');
  assert.equal(sampleCharacterMotion(asset, 330, {stepPhase: 0.3, cadence: 1.4}).blink, 0);
  let blinked = false;
  for (let frame = 0; frame < 330; frame += 1) {
    if (sampleCharacterMotion(asset, frame, {stepPhase: 0.3, cadence: 1.4}).blink > 0.5) {
      blinked = true;
      break;
    }
  }
  assert.ok(blinked, '目标女性在 330 前没有眨眼');
});

test('3 类群演在 330 帧至少出现 3 种不同姿态', () => {
  const poses = new Set(
    CHARACTER_ASSETS.filter((asset) => asset.id.startsWith('extra')).map((asset) => {
      const gait = asset.id === 'extra-a'
        ? {stepPhase: 0.12, cadence: 1.9}
        : asset.id === 'extra-b'
          ? {stepPhase: 0.48, cadence: 1.72}
          : {stepPhase: 0.83, cadence: 2.05};
      return sampleCharacterMotion(asset, 330, gait).armL.toFixed(3);
    }),
  );
  assert.ok(poses.size >= 3, `只有 ${poses.size} 种群演姿态`);
});

test('冻结语义：主角只在 330–333 被标记为冻结，群演 330 起一直冻结', () => {
  const protagonist = getCharacterAsset('protagonist');
  const target = getCharacterAsset('target');
  assert.equal(motionIsFrozen(protagonist, 329), false);
  assert.equal(motionIsFrozen(protagonist, 330), true);
  assert.equal(motionIsFrozen(protagonist, 334), false);
  assert.equal(motionIsFrozen(target, 329), false);
  assert.equal(motionIsFrozen(target, 330), true);
  assert.equal(motionIsFrozen(target, 449), true);
});
