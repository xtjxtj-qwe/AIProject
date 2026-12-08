import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleCamera} from '../src/lib/camera.ts';
import {projectPoint} from '../src/lib/projection.ts';

const WIDTH = 1920;
const HEIGHT = 1080;

test('注视点投影到画面正中', () => {
  for (const frame of [0, 120, 300, 330, 400, 449]) {
    const pose = sampleCamera(frame);
    const projected = projectPoint(pose.target, pose, WIDTH, HEIGHT);
    assert.equal(projected.visible, true, `frame ${frame} 注视点不可见`);
    assert.ok(Math.abs(projected.x - WIDTH / 2) < 1, `frame ${frame} x 偏移 ${projected.x}`);
    assert.ok(Math.abs(projected.y - HEIGHT / 2) < 1, `frame ${frame} y 偏移 ${projected.y}`);
  }
});

test('相机背后的点被判定为不可见（不会把数字画到错误位置）', () => {
  const pose = sampleCamera(200);
  const behind = [
    pose.position[0] - (pose.target[0] - pose.position[0]),
    pose.position[1] - (pose.target[1] - pose.position[1]),
    pose.position[2] - (pose.target[2] - pose.position[2]),
  ];
  assert.equal(projectPoint(behind, pose, WIDTH, HEIGHT).visible, false);
});

test('同一物体越远，投影尺寸越小', () => {
  const pose = sampleCamera(330);
  const forward = [
    pose.target[0] - pose.position[0],
    pose.target[1] - pose.position[1],
    pose.target[2] - pose.position[2],
  ];
  const length = Math.hypot(...forward) || 1;
  const along = (meters) => [
    pose.target[0] + (forward[0] / length) * meters,
    pose.target[1] + (forward[1] / length) * meters + 0.2,
    pose.target[2] + (forward[2] / length) * meters,
  ];
  const near = projectPoint(along(0.5), pose, WIDTH, HEIGHT);
  const far = projectPoint(along(8), pose, WIDTH, HEIGHT);
  assert.equal(near.visible, true);
  assert.equal(far.visible, true);
  assert.ok(near.scale > far.scale, '近大远小失效');
});

test('目标女性头顶的 HUD 锚点在 S03 里始终在画面内', () => {
  const anchor = [-1.76, 2.06, 0];
  for (let frame = 180; frame <= 329; frame += 5) {
    const projected = projectPoint(anchor, sampleCamera(frame), WIDTH, HEIGHT);
    assert.equal(projected.visible, true, `第 ${frame} 帧数字锚点丢失`);
    assert.ok(projected.x > 0 && projected.x < WIDTH, `第 ${frame} 帧 x 越界`);
    assert.ok(projected.y > 0 && projected.y < HEIGHT, `第 ${frame} 帧 y 越界`);
  }
});
