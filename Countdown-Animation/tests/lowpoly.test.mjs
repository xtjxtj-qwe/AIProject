import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  LOWPOLY_SHOT_SEGMENTS,
  lowPolyShotAt,
  projectLowPolyPoint,
  sampleLowPolyCamera,
} from '../src/styles/lowpoly/camera.ts';
import {
  LP_BUILDINGS,
  LP_EXTRAS,
  LP_GROUND_HEIGHT,
  LP_PROPS,
  LP_STREET,
  LP_TRAFFIC,
} from '../src/styles/lowpoly/layout.ts';
import {CROWD, PROTAGONIST} from '../src/data/crowd.ts';
import hudData from '../src/data/hud.json' with {type: 'json'};
import {countdownSeconds, formatCountdown} from '../src/lib/countdown.ts';
import {worldFrame} from '../src/lib/freeze.ts';
import {sampleCharacterMotion} from '../src/characters/performance.ts';
import {getCharacterAsset} from '../src/characters/types.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const styleDir = join(ROOT, 'src/styles/lowpoly');
const distance = (a, b) => Math.hypot(...a.map((value, index) => value - b[index]));

test('Countdown15LowPoly 注册为 450 帧 / 30fps / 1920x1080，前五种风格与基准版全部保留', () => {
  const root = read('src/Root.tsx');
  for (const id of [
    'Countdown15LowPoly',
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

  const scene = read('src/styles/lowpoly/CountdownLowPoly.tsx');
  assert.match(scene, /ThreeCanvas/);
  assert.match(scene, /camera=/);
  assert.match(scene, /fov: start\.fov/);
  assert.doesNotMatch(scene, /orthographic|OrthographicCamera/i);
  assert.match(scene, /AudioLayer/);
  assert.match(scene, /audioMix = 'master'/);
  assert.match(scene, /mix=\{audioMix\}/);
});

test('Low Poly 五段机位：90/180 硬切，330/390 连续，330 之后摄影机仍移动，S05 继续推近', () => {
  assert.deepEqual(
    LOWPOLY_SHOT_SEGMENTS.map((segment) => [segment.shot, segment.from, segment.to]),
    [['S01', 0, 90], ['S02', 90, 180], ['S03', 180, 330], ['S04', 330, 390], ['S05', 390, 450]],
  );
  assert.equal(lowPolyShotAt(89).shot, 'S01');
  assert.equal(lowPolyShotAt(90).shot, 'S02');
  assert.equal(lowPolyShotAt(179).shot, 'S02');
  assert.equal(lowPolyShotAt(180).shot, 'S03');
  assert.equal(lowPolyShotAt(329).shot, 'S03');
  assert.equal(lowPolyShotAt(330).shot, 'S04');
  assert.equal(lowPolyShotAt(389).shot, 'S04');
  assert.equal(lowPolyShotAt(390).shot, 'S05');
  assert.equal(lowPolyShotAt(449).shot, 'S05');

  for (const boundary of [330, 390]) {
    const left = sampleLowPolyCamera(boundary - 0.001);
    const right = sampleLowPolyCamera(boundary);
    assert.ok(distance(left.position, right.position) < 0.01);
    assert.ok(distance(left.target, right.target) < 0.01);
    assert.ok(Math.abs(left.fov - right.fov) < 0.01);
  }

  // 90 / 180 是真正的硬切，不靠连续运镜伪装同一镜头。
  assert.ok(distance(sampleLowPolyCamera(89).position, sampleLowPolyCamera(90).position) > 5);
  assert.ok(distance(sampleLowPolyCamera(179).position, sampleLowPolyCamera(180).position) > 5);

  const at330 = sampleLowPolyCamera(330);
  const at366 = sampleLowPolyCamera(366);
  assert.ok(distance(at330.position, at366.position) > 0.5);
  assert.ok(at366.position[2] > PROTAGONIST.z);
  assert.ok(sampleLowPolyCamera(390).position[2] < PROTAGONIST.z);
  assert.ok(sampleLowPolyCamera(449).fov < sampleLowPolyCamera(390).fov - 4);
  assert.ok(distance(sampleLowPolyCamera(390).position, sampleLowPolyCamera(449).position) > 0.2);
});

test('透视投影同几何：近大远小，相机背后不可见，数字锚点可计算', () => {
  const pose = {position: [0, 0, 1], target: [0, 0, 0], fov: 50};
  const near = projectLowPolyPoint([0.5, 0, -1], pose, 1920, 1080);
  const far = projectLowPolyPoint([0.5, 0, -3], pose, 1920, 1080);
  assert.ok(near.visible && far.visible);
  assert.ok(near.scale > far.scale * 1.9);
  assert.ok(Math.abs((near.x - 960) / (far.x - 960) - near.scale / far.scale) < 1e-9);
  assert.equal(projectLowPolyPoint([0, 0, 2], pose, 1920, 1080).visible, false);
});

test('城市是独立的低多边形体块：有前中后景、街道最小宽度、临街楼不侵入车道', () => {
  assert.ok(LP_BUILDINGS.length >= 30);
  assert.ok(LP_PROPS.length >= 20);
  assert.ok(LP_TRAFFIC.length >= 4);
  assert.ok(LP_EXTRAS.length >= 5);
  assert.ok(LP_STREET.avenueHalf >= 6);
  assert.ok(LP_BUILDINGS.filter((block) => block.facing === 'far').length >= 4);
  assert.ok(LP_BUILDINGS.filter((block) => block.facing === 'back').length >= 4);
  for (const block of LP_BUILDINGS.filter((candidate) => candidate.facing === 'left' || candidate.facing === 'right')) {
    const nearEdge = block.facing === 'left' ? block.x + block.width / 2 : block.x - block.width / 2;
    assert.ok(
      block.facing === 'left' ? nearEdge <= -LP_STREET.avenueHalf : nearEdge >= LP_STREET.avenueHalf,
      `${block.id} 侵入车行道`,
    );
  }
  const city = read('src/styles/lowpoly/LowPolyCity.tsx');
  assert.match(city, /LP_BUILDINGS\.map/);
  assert.match(city, /cylinderGeometry/);
  assert.match(city, /coneGeometry/);
  assert.match(city, /flatShading/);
  assert.doesNotMatch(city, /from '\.\.\/isometric/);
  assert.doesNotMatch(city, /boxGeometry args=\{\[block\.width/);

  const figure = read('src/styles/lowpoly/LowPolyFigure.tsx');
  assert.match(figure, /icosahedronGeometry/);
  assert.match(figure, /cylinderGeometry/);
  assert.match(figure, /flatShading/);
  assert.doesNotMatch(figure, /capsuleGeometry/);
  assert.doesNotMatch(figure, /Math\.random\(/);
});

test('主角、目标女性与群演共用表演接口；330 后非主角冻结，主角继续动作', () => {
  assert.equal(worldFrame(329), 329);
  assert.equal(worldFrame(330), 330);
  assert.equal(worldFrame(340), 330);
  assert.equal(worldFrame(449), 330);

  const targetAsset = getCharacterAsset('target');
  assert.deepEqual(
    sampleCharacterMotion(targetAsset, worldFrame(330), {stepPhase: 0.3, cadence: 1.4}),
    sampleCharacterMotion(targetAsset, worldFrame(449), {stepPhase: 0.3, cadence: 1.4}),
  );
  const protagonist = getCharacterAsset('protagonist');
  assert.equal(sampleCharacterMotion(protagonist, 332).blink, 0);
  assert.ok(sampleCharacterMotion(protagonist, 336).blink > 0);
  assert.equal(Math.abs(sampleCharacterMotion(protagonist, 411).headPitch), 0);
  assert.ok(sampleCharacterMotion(protagonist, 420).headPitch < -0.1);
  assert.notDeepEqual(sampleCharacterMotion(protagonist, 330), sampleCharacterMotion(protagonist, 449));

  assert.equal(LP_GROUND_HEIGHT(PROTAGONIST.x, PROTAGONIST.z), 0.07);
  const crowd = read('src/styles/lowpoly/LowPolyCrowd.tsx');
  assert.match(crowd, /worldFrame\(frame\)/);
  assert.match(crowd, /sampleCharacterMotion\(asset, worldFrame\(frame\)/);
  assert.match(crowd, /sampleCharacterMotion\(asset, frame/);
  assert.match(crowd, /CROWD\.map/);
  assert.match(crowd, /LowPolyProtagonist/);

  assert.notEqual(getCharacterAsset('target').hair, getCharacterAsset('protagonist').hair);
  assert.notEqual(getCharacterAsset('target').outfit, getCharacterAsset('protagonist').outfit);
});

test('数字读取现有 hud.json：329 为 00:01、330 为 00:00、449 为 00:09；S02 预告 168 起', () => {
  const target = hudData.anchors.find((anchor) => anchor.id === 'HUD-TARGET');
  const protagonist = hudData.anchors.find((anchor) => anchor.id === 'HUD-PROTAGONIST');
  assert.ok(target && protagonist);
  assert.equal(target.from, 180);
  assert.equal(target.to, 389);
  assert.equal(protagonist.from, 420);
  assert.equal(protagonist.to, 449);
  assert.equal(formatCountdown(countdownSeconds(329)), '00:01');
  assert.equal(formatCountdown(countdownSeconds(330)), '00:00');
  assert.equal(formatCountdown(countdownSeconds(449)), '00:00');
  assert.equal(protagonist.value, '00:09');

  const hud = read('src/styles/lowpoly/LowPolyHud.tsx');
  assert.match(hud, /hudData\.anchors/);
  assert.match(hud, /projectLowPolyPoint/);
  assert.match(hud, /anchor\.value === 'countdown'/);
  assert.match(hud, /frame >= 168 && frame <= 179/);
  assert.match(hud, /00:05/);
  assert.match(hud, /projection\.x < 140/);
});

test('纯代码 Low Poly：无外部图片/模型/视频、无随机数、无视频生成模型、无 T131', () => {
  const files = readdirSync(styleDir, {withFileTypes: true})
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => join(styleDir, entry.name));
  assert.ok(files.length >= 10);
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /https?:\/\//);
    assert.doesNotMatch(source, /\.(mp4|mov|webm|glb|gltf|obj|fbx|png|jpe?g)["']/i);
    assert.doesNotMatch(source, /Math\.random\(/);
    assert.doesNotMatch(source, /\b(sora|veo|kling|seedance)\b/i);
    assert.doesNotMatch(source, /T131|工程事故后/);
  }
});

test('声音原样复用 master：文件与 SHA256 不变，无 TTS/重混代码', () => {
  const scene = read('src/styles/lowpoly/CountdownLowPoly.tsx');
  assert.doesNotMatch(scene, /generate|tts|mixdown|encode/i);
  const master = join(ROOT, 'public/audio/countdown-15s-master.wav');
  assert.ok(existsSync(master));
  const hash = createHash('sha256').update(readFileSync(master)).digest('hex');
  assert.equal(hash, 'b637edb911fa6ca2b140619f2c5c67efebf4fbb16b6d86c782361843df89023e');
  const manifest = JSON.parse(read('src/data/audio-manifest.json'));
  assert.equal(manifest.master, 'audio/countdown-15s-master.wav');
});

test('package.json 的 test 脚本包含 lowpoly.test.mjs，并注册 Low Poly 渲染脚本', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.match(pkg.scripts.test, /tests\/lowpoly\.test\.mjs/);
  assert.match(pkg.scripts['render:lowpoly'], /Countdown15LowPoly/);
});
