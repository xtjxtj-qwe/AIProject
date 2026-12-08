import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {HUD_SHOT_SEGMENTS, hudCameraDistance, projectHudPoint, sampleHudCamera} from '../src/styles/hud/camera.ts';
import hudData from '../src/data/hud.json' with {type: 'json'};
import {countdownSeconds, formatCountdown} from '../src/lib/countdown.ts';
import {worldFrame} from '../src/lib/freeze.ts';
import {sampleCharacterMotion} from '../src/characters/performance.ts';
import {getCharacterAsset} from '../src/characters/types.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const styleDir = join(ROOT, 'src/styles/hud');
const distance = (a, b) => Math.hypot(...a.map((value, index) => value - b[index]));

test('Countdown15HUD 注册为 450 帧 / 30fps / 1920x1080，旧版本全部保留', () => {
  const root = read('src/Root.tsx');
  for (const id of ['Countdown15HUD', 'Countdown15Cartoon3D', 'Countdown15Isometric', 'Countdown25D', 'Countdown15', 'CharacterSheet']) {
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
  assert.match(read('src/styles/hud/CountdownHUD.tsx'), /AudioLayer/);
  assert.match(read('src/styles/hud/CountdownHUD.tsx'), /ThreeCanvas/);
  assert.match(read('src/styles/hud/HudCameraRig.tsx'), /camera\.fov = pose\.fov/);
  assert.match(read('src/styles/hud/HudCameraRig.tsx'), /updateProjectionMatrix/);
  assert.doesNotMatch(read('src/styles/hud/HudCameraRig.tsx'), /orthographic/i);
});

test('HUD 五段切点严格为 90 / 180 / 330 / 390，330 与 390 两侧逐值连续', () => {
  assert.deepEqual(
    HUD_SHOT_SEGMENTS.map((segment) => [segment.shot, segment.from, segment.to]),
    [['S01', 0, 90], ['S02', 90, 180], ['S03', 180, 330], ['S04', 330, 390], ['S05', 390, 450]],
  );
  for (const boundary of [330, 390]) {
    const before = HUD_SHOT_SEGMENTS.find((segment) => segment.to === boundary);
    const after = HUD_SHOT_SEGMENTS.find((segment) => segment.from === boundary);
    assert.ok(before && after);
    assert.deepEqual(before.keys.at(-1).pos, after.keys[0].pos);
    assert.deepEqual(before.keys.at(-1).target, after.keys[0].target);
    assert.equal(before.keys.at(-1).fov, after.keys[0].fov);
    const left = sampleHudCamera(boundary - 0.001);
    const right = sampleHudCamera(boundary);
    assert.ok(hudCameraDistance(left.position, right.position) < 0.01);
    assert.ok(hudCameraDistance(left.target, right.target) < 0.01);
    assert.ok(Math.abs(left.fov - right.fov) < 0.01);
  }
  const at330 = sampleHudCamera(330);
  const at366 = sampleHudCamera(366);
  assert.ok(hudCameraDistance(at330.position, at366.position) > 0.5);
  assert.ok(hudCameraDistance(at366.target, [0.8, 1.25, 4.2]) < 0.05);
  assert.ok(hudCameraDistance(sampleHudCamera(390).position, sampleHudCamera(449).position) > 0.4);
});

test('透视投影同几何：近大远小、相机背后不可见、目标框锚点随人物投影', () => {
  const pose = {position: [0, 0, 1], target: [0, 0, 0], fov: 50};
  const near = projectHudPoint([0.5, 0, -1], pose, 1920, 1080);
  const far = projectHudPoint([0.5, 0, -3], pose, 1920, 1080);
  assert.ok(near.visible && far.visible);
  assert.ok(near.scale > far.scale * 1.9);
  assert.ok(Math.abs((near.x - 960) / (far.x - 960) - near.scale / far.scale) < 1e-9);
  assert.equal(projectHudPoint([0, 0, 2], pose, 1920, 1080).visible, false);

  const at300 = sampleHudCamera(300);
  const target = projectHudPoint([-1.76, 1.73, 0], at300, 1920, 1080);
  assert.ok(target.visible);
  assert.ok(target.x > 600 && target.x < 1300);
  assert.ok(target.y > 120 && target.y < 800);
});

test('HUD 数据：目标 180–389、329 为 00:01、330 为 00:00；主角 420 后 00:09', () => {
  const target = hudData.anchors.find((anchor) => anchor.id === 'HUD-TARGET');
  const protagonist = hudData.anchors.find((anchor) => anchor.id === 'HUD-PROTAGONIST');
  assert.ok(target && protagonist);
  assert.equal(target.from, 180);
  assert.equal(target.to, 389);
  assert.equal(protagonist.from, 420);
  assert.equal(protagonist.to, 449);
  assert.equal(target.value, 'countdown');
  assert.equal(protagonist.value, '00:09');
  assert.equal(formatCountdown(countdownSeconds(329)), '00:01');
  assert.equal(formatCountdown(countdownSeconds(330)), '00:00');
  assert.equal(formatCountdown(countdownSeconds(300)), '00:01');
  assert.equal(formatCountdown(countdownSeconds(270)), '00:02');
  assert.equal(formatCountdown(countdownSeconds(240)), '00:03');
  assert.equal(formatCountdown(countdownSeconds(210)), '00:04');
  assert.equal(formatCountdown(countdownSeconds(180)), '00:05');
  const tracking = read('src/styles/hud/HudTracking.tsx');
  const data = read('src/styles/hud/hudData.ts');
  assert.match(tracking, /HUD_ANCHORS/);
  assert.match(tracking, /projectHudPoint/);
  assert.match(data, /anchor\.value === 'countdown'/);
});

test('330 后非主角冻结、主角继续；HUD 扫描更新但世界运动停止', () => {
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
  assert.ok(sampleCharacterMotion(protagonist, 420).headPitch < -0.1);
  assert.match(read('src/styles/hud/HudCrowd.tsx'), /worldFrame\(frame\)/);
  assert.match(read('src/styles/hud/HudCrowd.tsx'), /sampleCharacterMotion\(asset, frozenFrame/);
  assert.match(read('src/styles/hud/HudCrowd.tsx'), /sampleCharacterMotion\(getCharacterAsset\('protagonist'\), frame\)/);
  assert.match(read('src/styles/hud/HudTraffic.tsx'), /worldFrame/);
  assert.match(read('src/styles/hud/HudAmbient.tsx'), /worldFrame/);
  assert.match(read('src/styles/hud/HudScan.tsx'), /WORLD CLOCK LOCKED/);
});

test('字幕只读既有文案与时间：126–158 / 390–425，无新增台词', () => {
  const subtitles = JSON.parse(read('src/data/subtitles.json'));
  assert.deepEqual(
    subtitles.lines.map((line) => [line.from, line.to, line.zh]),
    [[126, 158, '那是什么？'], [390, 425, '轮到你了。']],
  );
  const layer = read('src/styles/hud/HudSubtitles.tsx');
  assert.match(layer, /subtitleData\.lines/);
  assert.match(layer, /frame >= item\.from && frame <= item\.to/);
  assert.doesNotMatch(layer, /那是什么|轮到你了/);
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
  assert.ok(files.length >= 16);
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /https?:\/\//);
    assert.doesNotMatch(source, /\.(mp4|mov|webm|glb|gltf|obj|fbx|png|jpe?g)["']/i);
    assert.doesNotMatch(source, /Math\.random\(/);
    assert.doesNotMatch(source, /\b(sora|veo|kling|seedance)\b/i);
  }
  assert.match(read('src/styles/hud/HudBackdrop.tsx'), /radial-gradient/);
});

test('声音原样复用 master：文件存在、SHA256 与基准一致、音频接口无生成/重混', () => {
  const scene = read('src/styles/hud/CountdownHUD.tsx');
  assert.match(scene, /AudioLayer/);
  assert.match(scene, /audioMix = 'master'/);
  assert.match(scene, /mix=\{audioMix\}/);
  assert.doesNotMatch(scene, /generate|tts|mixdown|encode/i);
  const master = join(ROOT, 'public/audio/countdown-15s-master.wav');
  assert.ok(existsSync(master));
  const hash = createHash('sha256').update(readFileSync(master)).digest('hex');
  assert.equal(hash, 'b637edb911fa6ca2b140619f2c5c67efebf4fbb16b6d86c782361843df89023e');
});

test('package.json 的 test 脚本包含 hud.test.mjs', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.match(pkg.scripts.test, /tests\/hud\.test\.mjs/);
});
