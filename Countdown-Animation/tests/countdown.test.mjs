import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_TICK_FRAMES,
  MAIN_TICK_FRAMES,
  SUB_TICK_FRAMES,
  countdownSeconds,
  formatCountdown,
  isTickFrame,
  tickPulse,
} from '../src/lib/countdown.ts';

test('数字在 180–330 之间从 00:05 走到 00:00', () => {
  assert.equal(countdownSeconds(179), null);
  assert.equal(countdownSeconds(180), 5);
  assert.equal(countdownSeconds(209), 5);
  assert.equal(countdownSeconds(210), 4);
  assert.equal(countdownSeconds(240), 3);
  assert.equal(countdownSeconds(270), 2);
  assert.equal(countdownSeconds(300), 1);
  assert.equal(countdownSeconds(329), 1);
  assert.equal(countdownSeconds(330), 0);
  assert.equal(countdownSeconds(449), 0);
});

test('格式固定为 00:0x，未开始显示 --:--', () => {
  assert.equal(formatCountdown(null), '--:--');
  assert.equal(formatCountdown(5), '00:05');
  assert.equal(formatCountdown(0), '00:00');
});

test('主拍 6 次、副拍 1 次，且都在 S03 内', () => {
  assert.deepEqual([...MAIN_TICK_FRAMES], [180, 210, 240, 270, 300, 330]);
  assert.deepEqual([...SUB_TICK_FRAMES], [315]);
  assert.deepEqual([...ALL_TICK_FRAMES], [180, 210, 240, 270, 300, 315, 330]);
});

test('每次数字跳变都正好有一次主拍', () => {
  // 180 是第一次出现数字的帧（179 还是 --:--），单独确认它也是主拍。
  assert.ok(MAIN_TICK_FRAMES.includes(180));
  for (let frame = 181; frame <= 330; frame += 1) {
    const previous = countdownSeconds(frame - 1);
    const current = countdownSeconds(frame);
    const changed = previous !== null && current !== null && previous !== current;
    assert.equal(
      changed,
      MAIN_TICK_FRAMES.includes(frame),
      `第 ${frame} 帧的数字变化与主拍不一致`,
    );
  }
});

test('tickPulse 只在滴答后 6 帧内为正，且每拍不跨到下一拍', () => {
  assert.equal(isTickFrame(180), true);
  assert.equal(isTickFrame(181), false);
  assert.ok(tickPulse(180) > 0.9);
  assert.equal(tickPulse(189), 0);
  assert.equal(tickPulse(179), 0);
});
