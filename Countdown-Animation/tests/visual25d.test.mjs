import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {
  BACKDROP_SKYLINE,
  BUILDING_BLOCKS,
  FAR_SKYLINE,
  FOREGROUND_PEDESTRIANS,
  PARKED_CARS,
  SCENE_LAYERS,
  TRAFFIC_25D,
} from '../src/styles/twoPointFiveD/data.ts';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const styleDir = join(ROOT, 'src/styles/twoPointFiveD');

test('Countdown25D 合成使用 450 帧 / 30fps / 1920x1080，并保留旧合成', () => {
  const root = read('src/Root.tsx');
  assert.match(root, /id="Countdown25D"/);
  assert.match(root, /durationInFrames=\{DURATION_IN_FRAMES\}/);
  assert.match(root, /fps=\{FPS\}/);
  assert.match(root, /width=\{WIDTH\}/);
  assert.match(root, /height=\{HEIGHT\}/);
  assert.match(read('src/lib/timeline.ts'), /timelineData\.durationInFrames/);
  const timeline = JSON.parse(read('src/data/timeline.json'));
  assert.equal(timeline.durationInFrames, 450);
  assert.equal(timeline.fps, 30);
  assert.equal(timeline.width, 1920);
  assert.equal(timeline.height, 1080);
  assert.match(root, /id="Countdown15"/);
  assert.match(root, /id="CharacterSheet"/);
  assert.match(read('src/styles/twoPointFiveD/Countdown25D.tsx'), /useVideoConfig/);
});

test('五段镜头与 90/180/330/390 边界保持，330 和 390 两侧完全连续', () => {
  const camera = JSON.parse(read('src/data/camera.json'));
  assert.equal(camera.segments.length, 5);
  assert.deepEqual(
    camera.segments.map((segment) => [segment.shot, segment.from, segment.to]),
    [
      ['S01', 0, 90],
      ['S02', 90, 180],
      ['S03', 180, 330],
      ['S04', 330, 390],
      ['S05', 390, 450],
    ],
  );
  for (const boundary of [330, 390]) {
    const before = camera.segments.find((segment) => segment.to === boundary);
    const after = camera.segments.find((segment) => segment.from === boundary);
    const beforeKey = before.keys.at(-1);
    const afterKey = after.keys[0];
    assert.equal(beforeKey.frame, boundary);
    assert.equal(afterKey.frame, boundary);
    assert.deepEqual(beforeKey.pos, afterKey.pos);
    assert.deepEqual(beforeKey.target, afterKey.target);
    assert.equal(beforeKey.fov, afterKey.fov);
  }
});

test('2.5D 场景具备前景 / 中景 / 远景三层，而不是只给旧几何体套滤镜', () => {
  assert.deepEqual(Object.keys(SCENE_LAYERS), ['foreground', 'midground', 'background']);
  assert.ok(SCENE_LAYERS.foreground.count >= 5, '前景层物件不足');
  assert.ok(SCENE_LAYERS.midground.count >= 10, '中景层物件不足');
  assert.ok(SCENE_LAYERS.background.count >= 30, '远景层物件不足');
  assert.ok(BUILDING_BLOCKS.length >= 24);
  assert.ok(BACKDROP_SKYLINE.length >= 7);
  assert.ok(FAR_SKYLINE.length >= 5);
  assert.ok(FOREGROUND_PEDESTRIANS.length >= 3);
  assert.ok(TRAFFIC_25D.length >= 4);
  assert.ok(PARKED_CARS.length >= 5);
});

test('城市纵深由 z 区间和视差层构成，S05 背景不是空天空', () => {
  const zs = [
    ...BUILDING_BLOCKS.map((block) => block.z),
    ...BACKDROP_SKYLINE.map((block) => block.z),
    ...FAR_SKYLINE.map((block) => block.z),
  ];
  assert.ok(Math.min(...zs) <= -100, '缺少 -Z 远景');
  assert.ok(Math.max(...zs) >= 130, '缺少 +Z 远景');
  const span = Math.max(...zs) - Math.min(...zs);
  assert.ok(span >= 200, `城市纵深只有 ${span}m`);
});

test('视觉层全部为纯代码几何体 / Canvas 纹理，不读取外部图片或视频生成结果', () => {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, {withFileTypes: true})) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(tsx?|ts)$/.test(entry.name)) files.push(path);
    }
  };
  walk(styleDir);
  assert.ok(files.length >= 12, '2.5D 风格文件不足');
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /https?:\/\//, `${file} 含外部 URL`);
    assert.doesNotMatch(source, /\.(mp4|mov|webm|glb|gltf|obj|fbx)["']/i, `${file} 引用外部模型/视频`);
  }
  assert.match(read('src/styles/twoPointFiveD/textures.ts'), /CanvasTexture/);
  assert.match(read('src/styles/twoPointFiveD/textures.ts'), /createSkylineTexture/);
});

test('声音原样复用 master，不在视觉层重新生成或改混音', () => {
  const scene = read('src/styles/twoPointFiveD/Countdown25D.tsx');
  assert.match(scene, /AudioLayer/);
  assert.match(scene, /audioMix = 'master'/);
  assert.match(scene, /mix=\{audioMix\}/);
  assert.doesNotMatch(scene, /generate|tts|mixdown|encode/i);
  const manifest = JSON.parse(read('src/data/audio-manifest.json'));
  assert.equal(manifest.master, 'audio/countdown-15s-master.wav');
  for (const [id, relative] of Object.entries(manifest.files)) {
    const absolute = join(ROOT, 'public', relative);
    assert.ok(existsSync(absolute), `${id} 缺失：${relative}`);
    assert.ok(statSync(absolute).size > 1000, `${id} 文件过小`);
  }
});

test('330 后环境冻结但仍可采样机位，S05 表情不依赖视频生成', () => {
  const traffic = read('src/styles/twoPointFiveD/Traffic.tsx');
  const ambient = read('src/styles/twoPointFiveD/AmbientLife.tsx');
  const crowd = read('src/styles/twoPointFiveD/Crowd25D.tsx');
  assert.match(traffic, /worldFrame/);
  assert.match(ambient, /worldFrame/);
  assert.match(crowd, /const motionFrame = worldFrame\(frame\);/);
  assert.match(crowd, /sampleCharacterMotion\(asset, motionFrame/);
  assert.match(crowd, /export const Protagonist25D[\s\S]*?sampleCharacterMotion\(asset, frame\)/);
});
