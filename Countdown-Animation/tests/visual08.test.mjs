import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  CLOSEUP_DURATION,
  CLOSEUP_FPS,
  sampleCloseupMotion,
} from '../src/styles/twoPointFiveD/closeup/performance.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

test('VISUAL-08 注册为 135 帧 / 30fps / 1920x1080，六种旧风格全部保留', () => {
  assert.equal(CLOSEUP_DURATION, 135);
  assert.equal(CLOSEUP_FPS, 30);

  const root = read('src/Root.tsx');
  for (const id of [
    'Countdown15Closeup',
    'Visual08Sheet',
    'Countdown15',
    'Countdown25D',
    'Countdown15Isometric',
    'Countdown15Cartoon3D',
    'Countdown15HUD',
    'Countdown15Motion2D',
    'Countdown15LowPoly',
    'CharacterSheet',
  ]) {
    assert.match(root, new RegExp(`id="${id}"`));
  }
  assert.match(root, /id="Countdown15Closeup"[\s\S]*?durationInFrames=\{CLOSEUP_DURATION\}/);
  assert.match(root, /id="Countdown15Closeup"[\s\S]*?fps=\{FPS\}/);
  assert.match(root, /id="Countdown15Closeup"[\s\S]*?width=\{WIDTH\}/);
  assert.match(root, /id="Countdown15Closeup"[\s\S]*?height=\{HEIGHT\}/);
});

test('五段表演在指定帧上成立，且全 135 帧数值有限、无跳变', () => {
  const samples = Array.from({length: CLOSEUP_DURATION}, (_, frame) => sampleCloseupMotion(frame));
  for (const [frame, m] of samples.entries()) {
    for (const [key, value] of Object.entries(m)) {
      assert.equal(Number.isFinite(value), true, `frame ${frame} ${key} is not finite`);
    }
  }

  const at = (frame) => sampleCloseupMotion(frame);
  const neutral = at(4);
  assert.ok(Math.abs(neutral.browRaise) < 0.05);
  assert.ok(neutral.mouthOpen < 0.1);
  assert.ok(Math.abs(neutral.eyeYaw) < 0.03);

  const surprise = at(36);
  assert.ok(surprise.eyeOpen > 1.2, 'surprise should widen eyes');
  assert.ok(surprise.browRaise > 1.0, 'surprise should lift brows');
  assert.ok(surprise.mouthOpen > 0.35, 'surprise should open mouth');
  assert.ok(surprise.jawOpen > 0.2, 'surprise should drop jaw');

  const tension = at(72);
  assert.ok(tension.browAngle > 0.4, 'tension should angle brows');
  assert.ok(tension.mouthPress > 0.6, 'tension should press lips');
  assert.ok(tension.eyeOpen < 0.85, 'tension should narrow eyes');
  assert.ok(tension.headPitch > 0.03, 'tension should lower head');

  const gaze = at(92);
  assert.ok(Math.abs(gaze.eyeYaw) > 0.25, 'gaze should move irises');
  assert.ok(Math.abs(gaze.headYaw) > 0.1, 'head should follow gaze');

  const back = at(126);
  assert.ok(Math.abs(back.browRaise) < 0.05);
  assert.ok(back.eyeOpen > 0.95 && back.eyeOpen < 1.05);
  assert.ok(back.mouthOpen < 0.1);
  assert.ok(Math.abs(back.eyeYaw) < 0.03);

  // 帧间连续：转头/眼位/嘴的开合不出现单帧大跳。
  for (let frame = 1; frame < CLOSEUP_DURATION; frame += 1) {
    const a = samples[frame - 1];
    const b = samples[frame];
    assert.ok(Math.abs(a.headYaw - b.headYaw) < 0.05, `headYaw jump at ${frame}`);
    assert.ok(Math.abs(a.eyeYaw - b.eyeYaw) < 0.12, `eyeYaw jump at ${frame}`);
    assert.ok(Math.abs(a.headPitch - b.headPitch) < 0.05, `headPitch jump at ${frame}`);
    assert.ok(Math.abs(a.mouthOpen - b.mouthOpen) < 0.12, `mouthOpen jump at ${frame}`);
  }
});

test('近景角色为 6.95 头身，脸部/眼/发/嘴全部由 Canvas 逐帧绘制', () => {
  const portrait = read('src/styles/twoPointFiveD/closeup/CloseupPortrait.tsx');
  assert.match(portrait, /1024/);
  assert.match(portrait, /1600/);
  assert.match(portrait, /drawEye/);
  assert.match(portrait, /drawBrow/);
  assert.match(portrait, /drawMouth/);
  assert.match(portrait, /drawHair/);
  assert.match(portrait, /drawNeck/);
  assert.match(portrait, /createCanvas|CanvasTexture/);
  assert.doesNotMatch(portrait, /Math\.random/);
  assert.doesNotMatch(portrait, /useVideoTexture|video/i);

  const proportions = read('src/data/character-assets.json');
  assert.match(proportions, /"height":\s*1\.78/);
  assert.match(portrait, /0\.256|6\.95|6\.9/);

  const protagonist = read('src/styles/twoPointFiveD/closeup/CloseupProtagonist.tsx');
  assert.match(protagonist, /1\.498/);
  assert.match(protagonist, /0\.05/);
});

test('场景复用 2.5D 城市、灯光、交通、空气层，声音只读取 amb-01 占位，不改 master', () => {
  const scene = read('src/styles/twoPointFiveD/closeup/CountdownCloseup.tsx');
  for (const moduleName of ['CityStatics', 'CinematicLighting', 'Traffic', 'AmbientLife', 'Atmosphere']) {
    assert.match(scene, new RegExp(moduleName));
  }
  assert.match(scene, /staticFile\('audio\/amb-01\.wav'\)/);
  assert.doesNotMatch(scene, /countdown-15s-master/);
  assert.doesNotMatch(scene, /writeFile|ffmpeg|exec|spawn/);
  assert.match(scene, /interpolate\(f, \[0, 14, CLOSEUP_DURATION - 16, CLOSEUP_DURATION - 1\], \[0, 0\.22, 0\.22, 0\]/);
});

test('联系表为九格，含正面、3/4 侧面、五种表情和原 S05 对照', () => {
  const sheet = read('src/Visual08Sheet.tsx');
  for (const label of ['FRONT', '3/4', 'SIDE', 'SURPRISE', 'TENSION', 'GAZE', 'RETURN', 'BLINK', 'ORIGINAL S05']) {
    assert.match(sheet, new RegExp(label));
  }
  assert.match(sheet, /gridTemplateColumns:\s*'repeat\(3, 1fr\)'/);
  assert.match(sheet, /gridTemplateRows:\s*'repeat\(3, 1fr\)'/);
});
