import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMERA_SEGMENTS,
  distance,
  sampleCamera,
  sampleSegment,
} from '../src/lib/camera.ts';
import {DURATION_IN_FRAMES, SHOTS} from '../src/lib/timeline.ts';

const lastKey = (segment) => segment.keys[segment.keys.length - 1];
const firstKey = (segment) => segment.keys[0];
const segmentOf = (shot) => {
  const found = CAMERA_SEGMENTS.find((item) => item.shot === shot);
  assert.ok(found, `缺少 ${shot} 的机位段`);
  return found;
};

test('机位段与镜头一一对应、首尾相接', () => {
  assert.equal(CAMERA_SEGMENTS.length, SHOTS.length);
  assert.deepEqual(
    CAMERA_SEGMENTS.map((segment) => segment.shot),
    SHOTS.map((shot) => shot.id),
  );
  for (const segment of CAMERA_SEGMENTS) {
    assert.equal(segment.from, SHOTS.find((shot) => shot.id === segment.shot).from);
  }
  for (let index = 1; index < CAMERA_SEGMENTS.length; index += 1) {
    assert.equal(CAMERA_SEGMENTS[index].from, CAMERA_SEGMENTS[index - 1].to);
  }
  assert.equal(CAMERA_SEGMENTS.at(-1).to, DURATION_IN_FRAMES);
});

test('每个机位段的关键帧都在段内且严格递增', () => {
  for (const segment of CAMERA_SEGMENTS) {
    assert.ok(segment.keys.length >= 4, `${segment.shot} 关键帧过少`);
    assert.equal(firstKey(segment).frame, segment.from);
    assert.equal(lastKey(segment).frame, segment.to, `${segment.shot} 末关键帧必须落在边界帧`);
    for (let index = 1; index < segment.keys.length; index += 1) {
      assert.ok(segment.keys[index].frame > segment.keys[index - 1].frame);
    }
  }
});

test('S03→S04 冻结不靠剪辑：330 两侧机位完全相同', () => {
  const before = lastKey(segmentOf('S03'));
  const after = firstKey(segmentOf('S04'));
  assert.equal(before.frame, 330);
  assert.equal(after.frame, 330);
  assert.deepEqual(before.pos, after.pos);
  assert.deepEqual(before.target, after.target);
  assert.equal(before.fov, after.fov);
});

test('S04→S05 转身不靠跳切：390 两侧机位完全相同', () => {
  const before = lastKey(segmentOf('S04'));
  const after = firstKey(segmentOf('S05'));
  assert.equal(before.frame, 390);
  assert.equal(after.frame, 390);
  assert.deepEqual(before.pos, after.pos);
  assert.deepEqual(before.target, after.target);
  assert.equal(before.fov, after.fov);
});

test('S01→S02 是刻意的硬切，机位必须明显跳变', () => {
  const before = lastKey(segmentOf('S01'));
  const after = firstKey(segmentOf('S02'));
  const jump = distance(
    [before.pos[0], before.pos[1], before.pos[2]],
    [after.pos[0], after.pos[1], after.pos[2]],
  );
  assert.ok(jump > 5, `S01→S02 位移只有 ${jump.toFixed(2)}m，不像硬切`);
});

test('冻结之后摄影机仍在移动（环境停、机位不停）', () => {
  const at330 = sampleCamera(330);
  const at340 = sampleCamera(340);
  const moved = distance(at330.position, at340.position);
  assert.ok(moved > 0.05, `330→340 机位只移动了 ${moved.toFixed(3)}m`);
});

test('机位采样覆盖全片且数值有限', () => {
  for (let frame = 0; frame < DURATION_IN_FRAMES; frame += 1) {
    const pose = sampleCamera(frame);
    for (const value of [...pose.position, ...pose.target, pose.fov]) {
      assert.ok(Number.isFinite(value), `frame ${frame} 出现非有限值`);
    }
    assert.ok(pose.fov >= 20 && pose.fov <= 50, `frame ${frame} fov 越界：${pose.fov}`);
  }
});

test('segment 采样在段内是连续的（相邻帧位移有上限）', () => {
  const segment = segmentOf('S03');
  let previous = sampleSegment(segment, segment.from);
  for (let frame = segment.from + 1; frame < segment.to; frame += 1) {
    const current = sampleSegment(segment, frame);
    const step = distance(previous.position, current.position);
    assert.ok(step < 0.5, `S03 第 ${frame} 帧机位跳了 ${step.toFixed(3)}m`);
    previous = current;
  }
});
