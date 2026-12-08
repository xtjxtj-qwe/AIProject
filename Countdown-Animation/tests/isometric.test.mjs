import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {
  ALL_BUILDINGS,
  ISO_EXTRAS,
  ISO_PARKED,
  ISO_TRAFFIC,
  PROPS,
  SCENE_STATS,
  SIDEWALKS,
  STREET,
  isoGroundHeight,
} from '../src/styles/isometric/data.ts';
import {
  ISO_SHOT_SEGMENTS,
  ISO_UP,
  ISO_VIEW_OFFSET,
  isoCameraPosition,
  projectIso,
  sampleIsoCamera,
} from '../src/styles/isometric/isoCamera.ts';
import {CROWD, PROTAGONIST} from '../src/data/crowd.ts';
import hudData from '../src/data/hud.json' with {type: 'json'};
import {countdownSeconds, formatCountdown} from '../src/lib/countdown.ts';
import {worldFrame} from '../src/lib/freeze.ts';
import {sampleCharacterMotion} from '../src/characters/performance.ts';
import {getCharacterAsset} from '../src/characters/types.ts';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const styleDir = join(ROOT, 'src/styles/isometric');

test('Countdown15Isometric 注册为 450 帧 / 30fps / 1920x1080，且基准版与 2.5D 仍在', () => {
  const root = read('src/Root.tsx');
  assert.match(root, /id="Countdown15Isometric"/);
  assert.match(root, /id="Countdown15"/);
  assert.match(root, /id="Countdown25D"/);
  assert.match(root, /durationInFrames=\{DURATION_IN_FRAMES\}/);
  assert.match(root, /fps=\{FPS\}/);
  assert.match(root, /width=\{WIDTH\}/);
  assert.match(root, /height=\{HEIGHT\}/);
  const timeline = JSON.parse(read('src/data/timeline.json'));
  assert.equal(timeline.durationInFrames, 450);
  assert.equal(timeline.fps, 30);
  assert.equal(timeline.width, 1920);
  assert.equal(timeline.height, 1080);
  assert.match(read('src/styles/isometric/CountdownIsometric.tsx'), /orthographic/);
});

test('等距摄影机是正交投影，且 450 帧内视线方向完全不变（没有透视灭点）', () => {
  const len = Math.hypot(...ISO_VIEW_OFFSET);
  assert.ok(Math.abs(len - 1) < 1e-9, 'ISO_VIEW_OFFSET 不是单位向量');
  // 真等距：三条轴在屏幕上等长 → 俯角 atan(1/√2) ≈ 35.264°，方位角 45°。
  const third = Math.sqrt(1 / 3);
  for (const component of ISO_VIEW_OFFSET) {
    assert.ok(Math.abs(component - third) < 1e-6, `方向分量不是 1/√3：${component}`);
  }
  assert.ok(Math.abs(ISO_UP[1] - Math.sqrt(2 / 3)) < 1e-6, '屏幕上方向不对');

  let reference = null;
  for (let frame = 0; frame < 450; frame += 7) {
    const pose = sampleIsoCamera(frame);
    const position = isoCameraPosition(pose);
    const dir = [
      (position[0] - pose.focus[0]) / 320,
      (position[1] - pose.focus[1]) / 320,
      (position[2] - pose.focus[2]) / 320,
    ];
    if (reference === null) {
      reference = dir;
      continue;
    }
    for (let index = 0; index < 3; index += 1) {
      assert.ok(Math.abs(dir[index] - reference[index]) < 1e-9, `frame ${frame} 视线方向漂移`);
    }
  }
});

test('五段镜头区间与 90/180/330/390 边界保持，330 与 390 两侧完全连续', () => {
  assert.deepEqual(
    ISO_SHOT_SEGMENTS.map((segment) => [segment.shot, segment.from, segment.to]),
    [
      ['S01', 0, 90],
      ['S02', 90, 180],
      ['S03', 180, 330],
      ['S04', 330, 390],
      ['S05', 390, 450],
    ],
  );
  for (const boundary of [330, 390]) {
    const before = ISO_SHOT_SEGMENTS.find((segment) => segment.to === boundary);
    const after = ISO_SHOT_SEGMENTS.find((segment) => segment.from === boundary);
    const beforeKey = before.keys.at(-1);
    const afterKey = after.keys[0];
    assert.equal(beforeKey.frame, boundary);
    assert.equal(afterKey.frame, boundary);
    assert.deepEqual(beforeKey.focus, afterKey.focus);
    assert.equal(beforeKey.zoom, afterKey.zoom);
    // 边界两侧逐值一致 → 采样出来必须几乎相同（容差只为浮点误差）
    const left = sampleIsoCamera(boundary - 0.001);
    const right = sampleIsoCamera(boundary);
    assert.ok(Math.hypot(...left.focus.map((value, index) => value - right.focus[index])) < 0.01);
    assert.ok(Math.abs(left.zoom - right.zoom) < 0.01);
  }
});

test('330 之后摄影机仍在平移/推近，S03 与 S05 都是单向推近', () => {
  const at330 = sampleIsoCamera(330);
  const at350 = sampleIsoCamera(350);
  const at389 = sampleIsoCamera(389);
  const pan = Math.hypot(...at350.focus.map((value, index) => value - at330.focus[index]));
  const pan2 = Math.hypot(...at389.focus.map((value, index) => value - at330.focus[index]));
  assert.ok(pan > 0.5, `330→350 摄影机只移动了 ${pan.toFixed(3)}m`);
  assert.ok(pan2 > 3, `330→389 摄影机只移动了 ${pan2.toFixed(3)}m`);

  for (let frame = 181; frame <= 330; frame += 1) {
    assert.ok(sampleIsoCamera(frame).zoom >= sampleIsoCamera(frame - 1).zoom - 1e-9, `S03 在 ${frame} 帧回拉`);
  }
  for (let frame = 391; frame <= 449; frame += 1) {
    assert.ok(sampleIsoCamera(frame).zoom >= sampleIsoCamera(frame - 1).zoom - 1e-9, `S05 在 ${frame} 帧回拉`);
  }
  assert.ok(sampleIsoCamera(449).zoom > sampleIsoCamera(390).zoom * 1.5, 'S05 推近幅度不足');
});

test('等距街区有真实空间组织：建筑/道具/车辆/行人都存在，且道路与人行道分层', () => {
  assert.ok(SCENE_STATS.buildings >= 30, `建筑只有 ${SCENE_STATS.buildings} 栋`);
  assert.ok(SCENE_STATS.props >= 20, `道具只有 ${SCENE_STATS.props} 件`);
  assert.ok(ISO_TRAFFIC.length >= 4, '行驶车辆不足');
  assert.ok(ISO_PARKED.length >= 3, '停放车辆不足');
  assert.ok(ISO_EXTRAS.length >= 6, '等距补充行人不足');
  assert.equal(SIDEWALKS.length, 8, '人行道分段数量不对');
  // 人行道比路面高，人物落点必须跟着抬起来，不能陷进地面。
  assert.ok(isoGroundHeight(8.1, 0.6) > 0.1, '右侧人行道高度不对');
  assert.equal(isoGroundHeight(0, 0), 0.04, '车行道落点不对');
  // 建筑必须真的退到街道两侧，中央走廊留给人物和车辆。
  for (const block of ALL_BUILDINGS) {
    const nearEdge = block.side === 'left' ? block.x + block.width / 2 : block.x - block.width / 2;
    if (block.row === 'far') {
      // 街尾封口楼横跨街道尽头，只要求不压进车行道。
      assert.ok(
        block.x + block.width / 2 <= -7 || block.x - block.width / 2 >= 7,
        `${block.id} 压在车行道上`,
      );
      continue;
    }
    assert.ok(
      block.side === 'left' ? nearEdge <= STREET.leftWalkOuter : nearEdge >= STREET.rightWalkOuter,
      `${block.id} 侵入街道：近街边 ${nearEdge}`,
    );
  }
});

test('等距视线走廊不被建筑遮挡：主角与目标女性从头到脚都能看见', () => {
  /**
   * 等距视线方向是 (1,1,1)/√3，水平前进 1m 就上升 1m。
   * 相机在 +X/+Z/+Y 一侧，所以只有“比人物更靠相机”（t > 0）的体块才可能挡住人物。
   * 落在对角线走廊里、且高度超过该处视线高度的建筑，会让人消失。
   */
  const corridorHeight = (x0, z0, y0, block) => {
    const sStart = Math.max(block.x - block.width / 2 - x0, block.z - block.depth / 2 - z0);
    const sEnd = Math.min(block.x + block.width / 2 - x0, block.z + block.depth / 2 - z0);
    const sFrom = Math.max(sStart, 0);
    if (sEnd <= sFrom) return null;
    return y0 + sFrom;
  };

  const subjects = [
    {id: 'target', x: -1.76, z: 0},
    {id: 'protagonist', x: PROTAGONIST.x, z: PROTAGONIST.z},
    ...CROWD.filter((agent) => ['c01', 'c02', 'c03'].includes(agent.id)).map((agent) => ({
      id: agent.id,
      x: agent.x,
      z: agent.z,
    })),
  ];

  for (const subject of subjects) {
    for (const block of ALL_BUILDINGS) {
      // 脚底是最低点，也是走廊里最容易被吃掉的位置。
      const height = corridorHeight(subject.x, subject.z, 0.05, block);
      if (height === null) continue;
      assert.ok(
        block.height < height,
        `${subject.id} 被 ${block.id} 遮挡：视线高 ${height.toFixed(2)}m，建筑高 ${block.height}m`,
      );
    }
  }
});

test('数字锚点仍来自 hud.json，跳变时点与冻结时点未改', () => {
  const anchors = hudData.anchors;
  const target = anchors.find((anchor) => anchor.id === 'HUD-TARGET');
  const protagonist = anchors.find((anchor) => anchor.id === 'HUD-PROTAGONIST');
  assert.ok(target && protagonist);
  assert.equal(target.from, 180);
  assert.equal(target.to, 389);
  assert.equal(protagonist.from, 420);
  assert.deepEqual(
    [180, 210, 240, 270, 300, 330].map((frame) => formatCountdown(countdownSeconds(frame))),
    ['00:05', '00:04', '00:03', '00:02', '00:01', '00:00'],
  );
  assert.equal(formatCountdown(countdownSeconds(329)), '00:01', '329 帧提前归零');
  assert.equal(formatCountdown(countdownSeconds(179)), '--:--', '180 帧之前不应出现倒计时');

  // HUD 投影必须跟着正交 zoom 走：同一点在 zoom 翻倍时偏移也翻倍。
  const pose = sampleIsoCamera(300);
  const near = projectIso([target.pos[0], target.pos[1], target.pos[2]], pose, 1920, 1080);
  const zoomed = projectIso([target.pos[0], target.pos[1], target.pos[2]], {...pose, zoom: pose.zoom * 2}, 1920, 1080);
  assert.ok(Math.abs((zoomed.x - 960) - (near.x - 960) * 2) < 1e-6);
  assert.ok(Math.abs((zoomed.y - 540) - (near.y - 540) * 2) < 1e-6);
});

test('330 后非主角全部冻结，主角仍按 performance.ts 表演', () => {
  assert.equal(worldFrame(330), 330);
  assert.equal(worldFrame(340), 330);
  assert.equal(worldFrame(449), 330);
  const targetAsset = getCharacterAsset('target');
  const a = sampleCharacterMotion(targetAsset, 330, {stepPhase: 0.3, cadence: 1.4});
  const b = sampleCharacterMotion(targetAsset, 449, {stepPhase: 0.3, cadence: 1.4});
  assert.deepEqual(a, b, '目标女性在 330 之后仍在动');

  const protagonist = getCharacterAsset('protagonist');
  const still = sampleCharacterMotion(protagonist, 332);
  assert.equal(still.blink, 0, '330–333 主角不应有动作');
  assert.ok(sampleCharacterMotion(protagonist, 336).blink > 0, '334 起应有眨眼');
  // partValue(+1) 表示抬头，映射到关节是 headPitch = -0.32（与 2.5D 同一套符号约定）。
  assert.equal(Math.abs(sampleCharacterMotion(protagonist, 411).headPitch), 0, '412 之前不应抬头');
  assert.ok(sampleCharacterMotion(protagonist, 420).headPitch < -0.1, '412 起应抬头');
  assert.equal(Math.abs(sampleCharacterMotion(protagonist, 430).headPitch), 0.32, '抬头幅度被改动');

  const crowd = read('src/styles/isometric/IsoCrowd.tsx');
  assert.match(crowd, /const motionFrame = worldFrame\(frame\);/);
  assert.match(crowd, /sampleCharacterMotion\(asset, motionFrame/);
  assert.match(crowd, /export const IsoProtagonist[\s\S]*?sampleCharacterMotion\(asset, frame\)/);
});

test('等距风格是纯代码动画：无外部图片/模型/视频，也不调用任何生成式服务', () => {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, {withFileTypes: true})) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.tsx?$/.test(entry.name)) files.push(path);
    }
  };
  walk(styleDir);
  assert.ok(files.length >= 10, `等距风格文件只有 ${files.length} 个`);
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /https?:\/\//, `${file} 含外部 URL`);
    assert.doesNotMatch(source, /\.(mp4|mov|webm|glb|gltf|obj|fbx|png|jpe?g)["']/i, `${file} 引用外部素材`);
    assert.doesNotMatch(source, /Math\.random\(/, `${file} 使用未设种子的随机数`);
    assert.doesNotMatch(source, /\b(sora|veo|kling|seedance)\b/i, `${file} 提到视频生成模型`);
  }
  assert.match(read('src/styles/isometric/textures.ts'), /CanvasTexture/);
  assert.match(read('src/styles/isometric/textures.ts'), /mulberry32/);
});

test('声音原样复用 master，不在等距层重新生成或改混音', () => {
  const scene = read('src/styles/isometric/CountdownIsometric.tsx');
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
