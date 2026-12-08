import test from 'node:test';
import assert from 'node:assert/strict';
import subtitlesData from '../src/data/subtitles.json' with {type: 'json'};
import cuesData from '../src/data/cues.json' with {type: 'json'};
import {FPS} from '../src/lib/timeline.ts';

const lines = subtitlesData.lines;

test('只有两句台词，且中英齐全', () => {
  assert.equal(lines.length, 2);
  for (const line of lines) {
    assert.ok(line.zh.length > 0, `${line.id} 缺中文`);
    assert.ok(line.en.length > 0, `${line.id} 缺英文`);
  }
});

test('中文文本与基准逐字一致（含全角标点）', () => {
  assert.equal(lines[0].zh, '那是什么？');
  assert.equal(lines[1].zh, '轮到你了。');
});

test('英文字幕克制、无感叹号、不用死亡威胁式表达', () => {
  assert.equal(lines[0].en, 'What is that?');
  assert.equal(lines[1].en, 'Your turn.');
  for (const line of lines) {
    assert.ok(!line.en.includes('!'), `${line.id} 英文不该有感叹号`);
    assert.ok(!/you'?re next/i.test(line.en), `${line.id} 英文不该用 You're next`);
  }
});

test('字幕与 VO cue 完全同帧', () => {
  for (const line of lines) {
    const cue = cuesData.cues.find((item) => item.id === line.cueId);
    assert.ok(cue, `${line.id} 找不到对应 cue`);
    assert.equal(line.from, cue.from, `${line.id} 起点与 ${cue.id} 不同`);
    assert.equal(line.to, cue.to, `${line.id} 终点与 ${cue.id} 不同`);
  }
});

test('毫秒时间戳与帧号换算一致（±1ms）', () => {
  for (const line of lines) {
    const expectedStart = (line.from / FPS) * 1000;
    const expectedEnd = ((line.to + 1) / FPS) * 1000;
    assert.ok(Math.abs(line.startMs - expectedStart) <= 1, `${line.id} startMs 偏差过大`);
    assert.ok(Math.abs(line.endMs - expectedEnd) <= 1, `${line.id} endMs 偏差过大`);
  }
});

test('每条字幕至少 0.9 秒可读时间', () => {
  for (const line of lines) {
    assert.ok(line.endMs - line.startMs >= 900, `${line.id} 太短`);
  }
});

test('阅读速度在中文 9 字/秒以内', () => {
  for (const line of lines) {
    const seconds = (line.endMs - line.startMs) / 1000;
    const cps = line.zh.length / seconds;
    assert.ok(cps <= 9, `${line.id} 中文 ${cps.toFixed(1)} 字/秒，过快`);
  }
});
