import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BEATS,
  DURATION_IN_FRAMES,
  FPS,
  HEIGHT,
  LAST_FRAME,
  SHOTS,
  WIDTH,
  ZERO_FRAME,
  frameToSeconds,
  shotAt,
} from '../src/lib/timeline.ts';

test('工程基础参数：30fps / 450 帧 / 1920×1080', () => {
  assert.equal(FPS, 30);
  assert.equal(DURATION_IN_FRAMES, 450);
  assert.equal(LAST_FRAME, 449);
  assert.equal(WIDTH, 1920);
  assert.equal(HEIGHT, 1080);
  assert.equal(frameToSeconds(450), 15);
});

test('归零帧 330 = 11.000s，且是 S04 的首帧', () => {
  assert.equal(ZERO_FRAME, 330);
  assert.equal(frameToSeconds(ZERO_FRAME), 11);
  assert.equal(shotAt(329)?.id, 'S03');
  assert.equal(shotAt(330)?.id, 'S04');
});

test('五段镜头首尾相接，无空帧、无重叠', () => {
  assert.equal(SHOTS.length, 5);
  assert.equal(SHOTS[0]?.from, 0);
  assert.equal(SHOTS.at(-1)?.to, LAST_FRAME);

  for (let index = 1; index < SHOTS.length; index += 1) {
    const previous = SHOTS[index - 1];
    const current = SHOTS[index];
    assert.ok(previous && current);
    assert.equal(current.from, previous.to + 1, `${previous.id} → ${current.id} 不连续`);
  }
});

test('0–449 每一帧都能落到唯一镜头', () => {
  for (let frame = 0; frame <= LAST_FRAME; frame += 1) {
    const shot = shotAt(frame);
    assert.ok(shot, `frame ${frame} 没有归属镜头`);
  }
});

test('镜头帧区间与基准 §5 完全一致', () => {
  assert.deepEqual(
    SHOTS.map((shot) => [shot.id, shot.from, shot.to]),
    [
      ['S01', 0, 89],
      ['S02', 90, 179],
      ['S03', 180, 329],
      ['S04', 330, 389],
      ['S05', 390, 449],
    ],
  );
});

test('S03 是 5 秒 / 150 帧的倒数段', () => {
  const shot = SHOTS.find((item) => item.id === 'S03');
  assert.ok(shot);
  assert.equal(shot.to - shot.from + 1, 150);
  assert.equal((shot.to - shot.from + 1) / FPS, 5);
});

test('帧级事件表的每个事件都落在合法帧且属于对应镜头', () => {
  assert.ok(BEATS.length >= 30, '事件表过少，疑似被截断');
  for (const beat of BEATS) {
    assert.ok(beat.frame >= 0 && beat.frame <= LAST_FRAME, `事件帧越界：${beat.frame}`);
    const shot = shotAt(beat.frame);
    assert.ok(shot, `事件帧 ${beat.frame} 没有镜头归属`);
    assert.equal(shot.id, beat.shot, `事件帧 ${beat.frame} 的镜头标注错误`);
  }
});

test('事件表按帧号单调递增', () => {
  for (let index = 1; index < BEATS.length; index += 1) {
    const previous = BEATS[index - 1];
    const current = BEATS[index];
    assert.ok(previous && current);
    assert.ok(current.frame > previous.frame, `事件帧未递增：${previous.frame} → ${current.frame}`);
  }
});
