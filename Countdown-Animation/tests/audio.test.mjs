import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import cuesData from '../src/data/cues.json' with {type: 'json'};
import manifest from '../src/data/audio-manifest.json' with {type: 'json'};
import {placementFor} from '../src/audio/placement.ts';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const REQUIRED = ['BGM-01', 'AMB-01', 'SFX-01', 'VO-01', 'SFX-02', 'SFX-03', 'SFX-04', 'VO-02', 'SFX-05'];

const cueById = (id) => {
  const cue = cuesData.cues.find((item) => item.id === id);
  assert.ok(cue, `缺少 cue ${id}`);
  return cue;
};

const wavInfo = (relativePath) => {
  const buffer = readFileSync(join(root, relativePath));
  assert.equal(buffer.toString('ascii', 0, 4), 'RIFF', `${relativePath} 不是 RIFF`);
  let offset = 12;
  let channels = 0;
  let sampleRate = 0;
  let bits = 0;
  let dataSize = 0;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (id === 'fmt ') {
      channels = buffer.readUInt16LE(offset + 10);
      sampleRate = buffer.readUInt32LE(offset + 12);
      bits = buffer.readUInt16LE(offset + 22);
    }
    if (id === 'data') {
      dataSize = size;
      break;
    }
    offset += 8 + size + (size % 2);
  }
  return {buffer, channels, sampleRate, bits, dataSize, duration: dataSize / (sampleRate * channels * (bits / 8))};
};

const allZero = (buffer, startSecond, endSecond, info) => {
  const frameBytes = info.channels * (info.bits / 8);
  const start = Math.round(startSecond * info.sampleRate) * frameBytes;
  const end = Math.round(endSecond * info.sampleRate) * frameBytes;
  // 跳过 44 字节左右的 WAV 头，直接在 data 区里找：这里用文件尾推算 data 起点。
  const dataStart = buffer.length - info.dataSize;
  for (let i = dataStart + start; i < dataStart + end; i += 1) {
    if (buffer[i] !== 0) return false;
  }
  return true;
};

test('9 条 cue 都有真实的 15 秒 / 48kHz / 24-bit / 立体声 WAV', () => {
  assert.deepEqual(Object.keys(manifest.files).sort(), REQUIRED.slice().sort());
  assert.ok(manifest.master, '缺少完整混音登记');
  assert.ok(existsSync(join(root, 'public', manifest.master)), '完整混音文件不存在');
  for (const id of REQUIRED) {
    const relative = manifest.files[id];
    assert.ok(relative, `${id} 未登记文件`);
    assert.ok(existsSync(join(root, 'public', relative)), `${id} 文件不存在：${relative}`);
    const info = wavInfo(`public/${relative}`);
    assert.equal(info.channels, 2, `${id} 不是立体声`);
    assert.equal(info.sampleRate, 48000, `${id} 采样率不是 48kHz`);
    assert.equal(info.bits, 24, `${id} 不是 24-bit`);
    assert.ok(Math.abs(info.duration - 15) < 0.002, `${id} 时长不是 15s：${info.duration}`);
  }
  const master = wavInfo(`public/${manifest.master}`);
  assert.equal(master.channels, 2);
  assert.equal(master.sampleRate, 48000);
  assert.equal(master.bits, 24);
  assert.ok(Math.abs(master.duration - 15) < 0.002, `master 时长不是 15s：${master.duration}`);
});

test('Remotion 放置：所有文件从 0 帧开始，BGM/AMB 封顶在 330（不含）', () => {
  assert.equal(placementFor(cueById('BGM-01')).durationInFrames, 330);
  assert.equal(placementFor(cueById('AMB-01')).durationInFrames, 330);
  assert.equal(placementFor(cueById('VO-01')).durationInFrames, 159);
  assert.equal(placementFor(cueById('VO-02')).durationInFrames, 426);
  assert.equal(placementFor(cueById('SFX-02')).durationInFrames, 331);
  assert.equal(placementFor(cueById('SFX-05')).durationInFrames, 450);
  for (const id of REQUIRED) {
    assert.equal(placementFor(cueById(id)).from, 0, `${id} 不应叠加 cue.from`);
  }
});

test('BGM/AMB 在 330 之后是数字零，不是低电平尾音', () => {
  for (const id of ['BGM-01', 'AMB-01']) {
    const relative = manifest.files[id];
    const info = wavInfo(`public/${relative}`);
    assert.ok(allZero(info.buffer, 11.0, 15.0, info), `${id} 330 后仍有样本`);
    assert.ok(!allZero(info.buffer, 10.9, 11.0, info), `${id} 329 之前就已经没有声音`);
  }
});

test('342–371 四条 stem 都是数字零（≤ -60 dBFS 的硬条件）', () => {
  for (const stem of ['stem-vo', 'stem-bgm', 'stem-ambience', 'stem-sfx']) {
    const info = wavInfo(`public/audio/${stem}.wav`);
    assert.ok(allZero(info.buffer, 342 / 30, 372 / 30, info), `${stem} 在 342–371 有残留`);
  }
});
