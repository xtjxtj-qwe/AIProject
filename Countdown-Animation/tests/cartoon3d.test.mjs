import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  CARTOON_SHOT_SEGMENTS,
  projectCartoonPoint,
  sampleCartoonCamera,
} from '../src/styles/cartoon3d/camera.ts';
import {ALL_BUILDINGS, PROPS, STREET, ISO_TRAFFIC, ISO_PARKED, ISO_EXTRAS} from '../src/styles/isometric/data.ts';
import {CROWD, PROTAGONIST} from '../src/data/crowd.ts';
import hudData from '../src/data/hud.json' with {type: 'json'};
import {countdownSeconds, formatCountdown} from '../src/lib/countdown.ts';
import {worldFrame} from '../src/lib/freeze.ts';
import {sampleCharacterMotion} from '../src/characters/performance.ts';
import {getCharacterAsset} from '../src/characters/types.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const styleDir = join(ROOT, 'src/styles/cartoon3d');
const distance = (a, b) => Math.hypot(...a.map((value, index) => value - b[index]));

test('Countdown15Cartoon3D 注册为 450 帧 / 30fps / 1920x1080，旧版本全部保留', () => {
  const root = read('src/Root.tsx');
  for (const id of ['Countdown15Cartoon3D', 'Countdown15', 'Countdown25D', 'Countdown15Isometric', 'CharacterSheet']) {
    assert.match(root, new RegExp(`id="${id}"`));
  }
  assert.match(root, /durationInFrames=\{DURATION_IN_FRAMES\}/);
  assert.match(root, /fps=\{FPS\}/);
  assert.match(root, /width=\{WIDTH\}/);
  assert.match(root, /height=\{HEIGHT\}/);
  const timeline = JSON.parse(read('src/data/timeline.json'));
  assert.equal(timeline.durationInFrames, 450);
  assert.equal(timeline.fps, 30);
  assert.equal(timeline.width, 1920);
  assert.equal(timeline.height, 1080);

  const scene = read('src/styles/cartoon3d/CountdownCartoon3D.tsx');
  assert.match(scene, /ThreeCanvas/);
  assert.match(scene, /fov: start\.fov/);
  assert.doesNotMatch(scene, /orthographic/i);
  const rig = read('src/styles/cartoon3d/CartoonCameraRig.tsx');
  assert.match(rig, /camera\.fov = pose\.fov/);
  assert.match(rig, /updateProjectionMatrix/);
  assert.doesNotMatch(rig, /orthographic/i);
});

test('五段透视机位在 330 / 390 两侧逐值连续，330 之后相机仍然移动', () => {
  assert.deepEqual(
    CARTOON_SHOT_SEGMENTS.map((segment) => [segment.shot, segment.from, segment.to]),
    [['S01', 0, 90], ['S02', 90, 180], ['S03', 180, 330], ['S04', 330, 390], ['S05', 390, 450]],
  );
  for (const boundary of [330, 390]) {
    const before = CARTOON_SHOT_SEGMENTS.find((segment) => segment.to === boundary);
    const after = CARTOON_SHOT_SEGMENTS.find((segment) => segment.from === boundary);
    assert.ok(before && after);
    assert.deepEqual(before.keys.at(-1).position, after.keys[0].position);
    assert.deepEqual(before.keys.at(-1).target, after.keys[0].target);
    assert.equal(before.keys.at(-1).fov, after.keys[0].fov);
    const left = sampleCartoonCamera(boundary - 0.001);
    const right = sampleCartoonCamera(boundary);
    assert.ok(distance(left.position, right.position) < 0.01);
    assert.ok(distance(left.target, right.target) < 0.01);
    assert.ok(Math.abs(left.fov - right.fov) < 0.01);
  }
  const at330 = sampleCartoonCamera(330);
  const at366 = sampleCartoonCamera(366);
  assert.ok(distance(at330.position, at366.position) > 0.5);
  assert.ok(distance(at366.target, [0.8, 1.2, 4.2]) < 0.05);
  assert.ok(at366.position[2] < PROTAGONIST.z);
  assert.ok(sampleCartoonCamera(449).fov < sampleCartoonCamera(390).fov - 2);
});

test('透视投影同几何：同尺寸物体近大远小，相机背后不可见', () => {
  const pose = {position: [0, 0, 1], target: [0, 0, 0], fov: 50};
  const near = projectCartoonPoint([0.5, 0, -1], pose, 1920, 1080);
  const far = projectCartoonPoint([0.5, 0, -3], pose, 1920, 1080);
  assert.ok(near.visible && far.visible);
  assert.ok(near.scale > far.scale * 1.9);
  assert.ok(Math.abs((near.x - 960) / (far.x - 960) - near.scale / far.scale) < 1e-9);
  assert.equal(projectCartoonPoint([0, 0, 2], pose, 1920, 1080).visible, false);
});

test('城市有足够体量，近街楼不压车行道', () => {
  assert.ok(ALL_BUILDINGS.length >= 30);
  assert.ok(PROPS.length >= 20);
  assert.ok(ISO_TRAFFIC.length >= 4);
  assert.ok(ISO_PARKED.length >= 3);
  assert.ok(ISO_EXTRAS.length >= 5);
  assert.ok(STREET.avenueHalf >= 6);
  for (const block of ALL_BUILDINGS) {
    const nearEdge = block.side === 'left' ? block.x + block.width / 2 : block.x - block.width / 2;
    assert.ok(block.side === 'left' ? nearEdge <= -STREET.avenueHalf : nearEdge >= STREET.avenueHalf, `${block.id} 侵入车行道`);
  }
  const city = read('src/styles/cartoon3d/CartoonCity.tsx');
  assert.match(city, /ALL_BUILDINGS\.map/);
  assert.match(city, /SIDEWALKS\.map/);
  assert.match(city, /meshToonMaterial/);
});

test('HUD 仍读 hud.json；329 为 00:01、330 为 00:00、449 为 00:09', () => {
  const target = hudData.anchors.find((anchor) => anchor.id === 'HUD-TARGET');
  const protagonist = hudData.anchors.find((anchor) => anchor.id === 'HUD-PROTAGONIST');
  assert.ok(target && protagonist);
  assert.equal(target.from, 180);
  assert.equal(target.to, 389);
  assert.equal(protagonist.from, 420);
  assert.equal(protagonist.to, 449);
  assert.equal(formatCountdown(countdownSeconds(329)), '00:01');
  assert.equal(formatCountdown(countdownSeconds(330)), '00:00');
  assert.equal(protagonist.value, '00:09');
  const hud = read('src/styles/cartoon3d/CartoonHud.tsx');
  assert.match(hud, /hudData\.anchors/);
  assert.match(hud, /projectCartoonPoint/);
  assert.match(hud, /anchor\.value === 'countdown'/);
});

test('330 后环境/群演冻结，主角继续按 performance 表演', () => {
  assert.equal(worldFrame(330), 330);
  assert.equal(worldFrame(340), 330);
  assert.equal(worldFrame(449), 330);
  const targetAsset = getCharacterAsset('target');
  const a = sampleCharacterMotion(targetAsset, 330, {stepPhase: 0.3, cadence: 1.4});
  const b = sampleCharacterMotion(targetAsset, 449, {stepPhase: 0.3, cadence: 1.4});
  assert.deepEqual(a, b);
  const protagonist = getCharacterAsset('protagonist');
  assert.equal(sampleCharacterMotion(protagonist, 332).blink, 0);
  assert.ok(sampleCharacterMotion(protagonist, 336).blink > 0);
  assert.equal(Math.abs(sampleCharacterMotion(protagonist, 411).headPitch), 0);
  assert.ok(sampleCharacterMotion(protagonist, 420).headPitch < -0.1);
  assert.match(read('src/styles/cartoon3d/CartoonCrowd.tsx'), /const motionFrame = worldFrame\(frame\)/);
  assert.match(read('src/styles/cartoon3d/CartoonCrowd.tsx'), /sampleCharacterMotion\(asset, motionFrame/);
  assert.match(read('src/styles/cartoon3d/CartoonCrowd.tsx'), /sampleCharacterMotion\(asset, frame/);
  assert.match(read('src/styles/cartoon3d/CartoonTraffic.tsx'), /worldFrame/);
  assert.match(read('src/styles/cartoon3d/CartoonAmbient.tsx'), /worldFrame/);
});

test('纯代码动画：无外部图片/模型/视频、无未设种子随机数、无视频生成模型', () => {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, {withFileTypes: true})) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.tsx?$/.test(entry.name)) files.push(path);
    }
  };
  walk(styleDir);
  assert.ok(files.length >= 12);
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /https?:\/\//);
    assert.doesNotMatch(source, /\.(mp4|mov|webm|glb|gltf|obj|fbx|png|jpe?g)["']/i);
    assert.doesNotMatch(source, /Math\.random\(/);
    assert.doesNotMatch(source, /\b(sora|veo|kling|seedance)\b/i);
  }
});

test('声音原样复用 master，不重新生成/不改混音，manifest 文件齐全', () => {
  const scene = read('src/styles/cartoon3d/CountdownCartoon3D.tsx');
  assert.match(scene, /AudioLayer/);
  assert.match(scene, /audioMix = 'master'/);
  assert.match(scene, /mix=\{audioMix\}/);
  assert.doesNotMatch(scene, /generate|tts|mixdown|encode/i);
  const manifest = JSON.parse(read('src/data/audio-manifest.json'));
  assert.equal(manifest.master, 'audio/countdown-15s-master.wav');
  for (const relative of Object.values(manifest.files)) {
    const absolute = join(ROOT, 'public', relative);
    assert.ok(existsSync(absolute));
    assert.ok(statSync(absolute).size > 1000);
  }
});
