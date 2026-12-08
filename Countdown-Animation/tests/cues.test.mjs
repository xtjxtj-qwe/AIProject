import test from 'node:test';
import assert from 'node:assert/strict';
import cuesData from '../src/data/cues.json' with {type: 'json'};
import {ALL_TICK_FRAMES} from '../src/lib/countdown.ts';
import {LAST_FRAME} from '../src/lib/timeline.ts';

const cues = cuesData.cues;
const byId = (id) => {
  const found = cues.find((cue) => cue.id === id);
  assert.ok(found, `缺少 cue：${id}`);
  return found;
};

test('基准要求的 9 条 cue 全部存在', () => {
  const required = ['BGM-01', 'AMB-01', 'SFX-01', 'VO-01', 'SFX-02', 'SFX-03', 'SFX-04', 'VO-02', 'SFX-05'];
  assert.deepEqual(cues.map((cue) => cue.id).sort(), required.sort());
});

test('四条轨都有内容', () => {
  const tracks = new Set(cues.map((cue) => cue.track));
  for (const track of ['VO', 'BGM', 'AMBIENCE', 'SFX']) {
    assert.ok(tracks.has(track), `缺少轨道：${track}`);
  }
});

test('BGM 与环境音在 330 归零处切断（最后一个有声帧是 329）', () => {
  assert.equal(byId('BGM-01').to, 329);
  assert.equal(byId('AMB-01').to, 329);
  const boundary = (cue) => (cue.to + 1) / 30;
  assert.equal(boundary(byId('BGM-01')), 11);
  assert.equal(boundary(byId('AMB-01')), 11);
});

test('330 切断策略是硬切：不存在提前淡出', () => {
  const policy = cuesData.cutPolicy;
  assert.equal(policy.zeroFrame, 330);
  assert.equal(policy.lastAudibleFrame, 329);
  assert.equal(policy.bgmAmbience, 'hard-cut');
  assert.equal(policy.preFade, 'none');
  assert.ok(policy.antiClickMaxMs <= 5, '防爆音上限必须 ≤5ms');
  assert.equal(policy.postZero, 'silent-except-sfx');
  for (const id of ['BGM-01', 'AMB-01']) {
    const cue = byId(id);
    assert.equal(cue.to, policy.lastAudibleFrame, `${id} 最后一个有声帧必须是 329`);
    assert.ok(cue.gainEndDb >= cue.gainStartDb, `${id} 在切点前是向下收，可能被听成提前淡出`);
  }
});

test('330 起 BGM/AMB 不延续，331–341 只有 SFX-03', () => {
  for (let frame = 330; frame <= 341; frame += 1) {
    const bed = cues.filter(
      (cue) => (cue.track === 'BGM' || cue.track === 'AMBIENCE') && frame >= cue.from && frame <= cue.to,
    );
    assert.deepEqual(bed, [], `第 ${frame} 帧仍有 BGM/AMB`);
  }
  for (let frame = 331; frame <= 341; frame += 1) {
    const sfx = cues
      .filter((cue) => cue.track === 'SFX' && frame >= cue.from && frame <= cue.to)
      .map((cue) => cue.id);
    assert.deepEqual(sfx, ['SFX-03'], `第 ${frame} 帧 SFX 不是只有 SFX-03`);
  }
});

test('342–371 是真正的静默窗口（没有任何 cue 处于活动状态）', () => {
  const window = cuesData.silenceWindows[0];
  assert.deepEqual([window.from, window.to], [342, 371]);
  for (let frame = window.from; frame <= window.to; frame += 1) {
    const active = cues.filter((cue) => frame >= cue.from && frame <= cue.to);
    assert.deepEqual(active, [], `第 ${frame} 帧仍有 ${active.map((cue) => cue.id).join(',')}`);
  }
});

test('滴答与数字跳变同源：SFX-02 覆盖 180–330', () => {
  const tick = byId('SFX-02');
  assert.equal(tick.from, 180);
  assert.equal(tick.to, 330);
  for (const frame of ALL_TICK_FRAMES) {
    assert.ok(frame >= tick.from && frame <= tick.to, `滴答帧 ${frame} 不在 SFX-02 内`);
  }
});

test('对白时间与基准一致（4.2–5.3s / 13.0–14.2s）', () => {
  assert.deepEqual([byId('VO-01').from, byId('VO-01').to], [126, 158]);
  assert.deepEqual([byId('VO-02').from, byId('VO-02').to], [390, 425]);
  assert.equal((byId('VO-01').to + 1) / 30, 5.3);
  assert.equal((byId('VO-02').to + 1) / 30, 14.2);
});

test('对白文本与基准逐字一致', () => {
  assert.ok(byId('VO-01').content.includes('那是什么？'));
  assert.ok(byId('VO-02').content.includes('轮到你了。'));
});

test('所有 cue 帧区间合法且音量范围可解释', () => {
  for (const cue of cues) {
    assert.ok(cue.from >= 0, `${cue.id} 起点越界`);
    assert.ok(cue.to <= LAST_FRAME, `${cue.id} 终点越界`);
    assert.ok(cue.to > cue.from, `${cue.id} 区间非法`);
    assert.ok(cue.gainStartDb <= 0 && cue.gainStartDb >= -60, `${cue.id} 起始增益异常`);
    assert.ok(cue.gainEndDb <= 0 && cue.gainEndDb >= -60, `${cue.id} 结束增益异常`);
    assert.ok(['planned', 'ready'].includes(cue.status));
    assert.ok(cue.license.length > 0, `${cue.id} 缺少许可字段`);
  }
});

test('ASSET-01 已把 9 条 cue 全部登记为真实文件', async () => {
  const manifest = (await import('../src/data/audio-manifest.json', {with: {type: 'json'}})).default;
  assert.equal(Object.keys(manifest.files).length, 9);
  for (const cue of cues) {
    assert.equal(cue.status, 'ready', `${cue.id} 未标记 ready`);
    assert.ok(manifest.files[cue.id], `${cue.id} 未登记音频文件`);
  }
});
