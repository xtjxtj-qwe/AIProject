import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  MOTION2D_SHOT_SEGMENTS,
  cameraDistance,
  cameraTransform,
  motion2DShotAt,
  projectMotion2DPoint,
  sampleMotion2DCamera,
} from '../src/styles/motion2d/camera.ts';
import {
  M2_PROTAGONIST,
  M2_S02_CAST,
  M2_S02_NUMBER_FOR,
  M2_TARGET,
  motionWorldFrame,
  protagonistCountdownText,
  targetCountdownText,
} from '../src/styles/motion2d/layout.ts';
import {sampleCharacterMotion} from '../src/characters/performance.ts';
import {getCharacterAsset} from '../src/characters/types.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

test('Countdown15Motion2D 注册为 450 帧 / 30fps / 1920x1080，旧版本全部保留，且为纯 SVG/React', () => {
  const root = read('src/Root.tsx');
  for (const id of [
    'Countdown15Motion2D',
    'Countdown15HUD',
    'Countdown15Cartoon3D',
    'Countdown15Isometric',
    'Countdown25D',
    'Countdown15',
    'CharacterSheet',
  ]) {
    assert.match(root, new RegExp(`id="${id}"`));
  }
  assert.match(root, /durationInFrames=\{DURATION_IN_FRAMES\}/);
  assert.match(root, /fps=\{FPS\}/);
  assert.match(root, /width=\{WIDTH\}/);
  assert.match(root, /height=\{HEIGHT\}/);

  const scene = read('src/styles/motion2d/CountdownMotion2D.tsx');
  assert.match(scene, /<svg/);
  assert.match(scene, /AudioLayer/);
  assert.doesNotMatch(scene, /ThreeCanvas|@react-three|orthographic|PerspectiveCamera/i);
});

test('2D 五段切点严格为 90 / 180 / 330 / 390，330 与 390 两侧相机逐值连续', () => {
  assert.deepEqual(
    MOTION2D_SHOT_SEGMENTS.map((segment) => [segment.shot, segment.from, segment.to]),
    [['S01', 0, 90], ['S02', 90, 180], ['S03', 180, 330], ['S04', 330, 390], ['S05', 390, 450]],
  );
  assert.equal(motion2DShotAt(89).shot, 'S01');
  assert.equal(motion2DShotAt(90).shot, 'S02');
  assert.equal(motion2DShotAt(179).shot, 'S02');
  assert.equal(motion2DShotAt(180).shot, 'S03');
  assert.equal(motion2DShotAt(329).shot, 'S03');
  assert.equal(motion2DShotAt(330).shot, 'S04');
  assert.equal(motion2DShotAt(389).shot, 'S04');
  assert.equal(motion2DShotAt(390).shot, 'S05');
  assert.equal(motion2DShotAt(449).shot, 'S05');

  for (const boundary of [330, 390]) {
    const left = sampleMotion2DCamera(boundary - 0.001);
    const right = sampleMotion2DCamera(boundary);
    assert.ok(cameraDistance(left, right) < 0.01);
  }

  // 90 / 180 是真正硬切，不靠连续运镜伪装成同一镜头。
  assert.ok(cameraDistance(sampleMotion2DCamera(89), sampleMotion2DCamera(90)) > 50);
  assert.ok(cameraDistance(sampleMotion2DCamera(179), sampleMotion2DCamera(180)) > 50);
  assert.ok(cameraDistance(sampleMotion2DCamera(330), sampleMotion2DCamera(366)) > 50);
  assert.ok(cameraDistance(sampleMotion2DCamera(390), sampleMotion2DCamera(449)) > 50);
});

test('二维摄影机是平面中心/缩放变换；投影与 transform 同几何；不同 depth 产生视差', () => {
  const neutral = {cx: 960, cy: 540, zoom: 1};
  assert.deepEqual(projectMotion2DPoint([960, 540], neutral), {x: 960, y: 540});
  assert.deepEqual(projectMotion2DPoint([1000, 540], neutral), {x: 1000, y: 540});

  const zoomed = {cx: 960, cy: 540, zoom: 1.2};
  assert.equal(projectMotion2DPoint([1000, 540], zoomed).x, 1008);
  assert.equal(projectMotion2DPoint([960, 500], zoomed).y, 492);

  const foreground = cameraTransform({cx: 1100, cy: 540, zoom: 1.2}, 1);
  const background = cameraTransform({cx: 1100, cy: 540, zoom: 1.2}, 0.2);
  assert.match(foreground, /scale\(1\.20000\)/);
  assert.doesNotMatch(background, /scale\(1\.20000\)/);
  assert.notEqual(foreground, background);
});

test('S02 目标是街面目标（x=1360），不是 S03 舞台目标（x=620）；目标数字预告 168 起为 00:05', () => {
  const streetTarget = M2_S02_CAST.find((figure) => figure.role === 'target');
  assert.ok(streetTarget);
  assert.equal(streetTarget.x, 1360);
  assert.equal(M2_TARGET.x, 620);
  assert.equal(M2_PROTAGONIST.x, 1380);

  assert.equal(M2_S02_NUMBER_FOR('c01')?.value, '00:47');
  assert.equal(M2_S02_NUMBER_FOR('c02')?.value, '01:12');
  assert.equal(M2_S02_NUMBER_FOR('c03')?.value, '00:23');
  assert.equal(M2_S02_NUMBER_FOR('target')?.value, '00:05');
  assert.equal(M2_S02_NUMBER_FOR('target')?.from, 168);

  assert.equal(targetCountdownText(167), null);
  assert.equal(targetCountdownText(168), '00:05');
  assert.equal(targetCountdownText(179), '00:05');
  assert.equal(targetCountdownText(180), '00:05');
  assert.equal(targetCountdownText(210), '00:04');
  assert.equal(targetCountdownText(240), '00:03');
  assert.equal(targetCountdownText(270), '00:02');
  assert.equal(targetCountdownText(300), '00:01');
  assert.equal(targetCountdownText(329), '00:01');
  assert.equal(targetCountdownText(330), '00:00');
});

test('330 起非主角冻结在 329 姿态；主角继续表演；420 起主角数字 00:09', () => {
  assert.equal(motionWorldFrame(329), 329);
  assert.equal(motionWorldFrame(330), 329);
  assert.equal(motionWorldFrame(366), 329);
  assert.equal(motionWorldFrame(449), 329);

  const targetAsset = getCharacterAsset('target');
  const targetAt330 = sampleCharacterMotion(targetAsset, motionWorldFrame(330), {stepPhase: 0.3, cadence: 1.4});
  const targetAt449 = sampleCharacterMotion(targetAsset, motionWorldFrame(449), {stepPhase: 0.3, cadence: 1.4});
  assert.deepEqual(targetAt330, targetAt449);

  const protagonistAsset = getCharacterAsset('protagonist');
  assert.notDeepEqual(
    sampleCharacterMotion(protagonistAsset, 330),
    sampleCharacterMotion(protagonistAsset, 449),
  );
  assert.ok(sampleCharacterMotion(protagonistAsset, 420).headPitch < -0.1);

  assert.equal(protagonistCountdownText(419), null);
  assert.equal(protagonistCountdownText(420), '00:09');
  assert.equal(protagonistCountdownText(449), '00:09');

  const character = read('src/styles/motion2d/Motion2DCharacter.tsx');
  assert.match(character, /motionWorldFrame\(frame\)/);
  assert.match(character, /figure\.role === 'protagonist' \? frame/);
});

test('字幕只读既有 126–158 / 390–425 两条；不新增台词', () => {
  const subtitles = JSON.parse(read('src/data/subtitles.json'));
  assert.deepEqual(
    subtitles.lines.map((line) => [line.from, line.to, line.zh]),
    [[126, 158, '那是什么？'], [390, 425, '轮到你了。']],
  );
  const layer = read('src/styles/motion2d/Motion2DSubtitles.tsx');
  assert.match(layer, /subtitles\.lines/);
  assert.match(layer, /frame >= candidate\.from && frame <= candidate\.to/);
  assert.doesNotMatch(layer, /那是什么|轮到你了/);
});

test('纯代码 2D：无外部图片/视频/模型，无未设种子随机数，无 3D 运行库', () => {
  const dir = join(ROOT, 'src/styles/motion2d');
  const files = readdirSync(dir, {withFileTypes: true})
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => entry.name);
  assert.ok(files.length >= 10);
  for (const file of files) {
    const source = readFileSync(join(dir, file), 'utf8');
    assert.doesNotMatch(source, /https?:\/\//);
    assert.doesNotMatch(source, /\.(mp4|mov|webm|glb|gltf|obj|fbx|png|jpe?g)["']/i);
    assert.doesNotMatch(source, /Math\.random\(/);
    assert.doesNotMatch(source, /\b(sora|veo|kling|seedance)\b/i);
  }
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    assert.doesNotMatch(entry.name, /\.(png|jpe?g|webp|gif|mp4|mov|glb|gltf)$/i);
  }
});

test('音频原样复用 master：文件存在、SHA256 与基准一致、无 TTS/重混代码', () => {
  const scene = read('src/styles/motion2d/CountdownMotion2D.tsx');
  assert.match(scene, /audioMix = 'master'/);
  assert.match(scene, /mix=\{audioMix\}/);
  assert.doesNotMatch(scene, /generate|tts|mixdown|encode/i);

  const master = join(ROOT, 'public/audio/countdown-15s-master.wav');
  assert.ok(existsSync(master));
  const hash = createHash('sha256').update(readFileSync(master)).digest('hex');
  assert.equal(hash, 'b637edb911fa6ca2b140619f2c5c67efebf4fbb16b6d86c782361843df89023e');
});

test('package.json 的 test 脚本包含 motion2d.test.mjs，且注册了本风格渲染脚本', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.match(pkg.scripts.test, /tests\/motion2d\.test\.mjs/);
  assert.match(pkg.scripts['render:motion2d'], /Countdown15Motion2D/);
});
