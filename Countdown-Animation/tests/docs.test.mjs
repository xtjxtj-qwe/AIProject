import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

/**
 * BASE-02 经任务书授权修订基准（330 声音切断 + 风格摄影机边界）；
 * 哈希随之更新，用来防止后续无意改动基准正文。
 */
// 统一按 LF 规范化后哈希正文，避免 Windows CRLF / Linux LF 造成误报。
const BASELINE_SHA256 = 'bf6a3d9f02afc87d298d5d16a05462b9a71d72076c7b16cecfee52e19e89be37';

test('统一视听基准与 BASE-02 修订版一致', () => {
  const file = join(root, 'docs/统一视听基准_V1.1.md');
  assert.ok(existsSync(file), '缺少基准文件');
  const normalized = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  const hash = createHash('sha256').update(normalized, 'utf8').digest('hex');
  assert.equal(hash, BASELINE_SHA256, '基准文件被改动过');
});

test('CSV 与 Markdown 表格和 JSON 数据源同步', () => {
  const output = execFileSync('node', ['scripts/emit-docs.mjs', '--check'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.match(output, /docs check passed/);
});

test('任务书要求的交付物（含 BASE-02 报告）都在 Countdown-Animation 内', () => {
  const required = [
    'docs/统一视听基准_V1.1.md',
    'docs/帧级分镜与运镜表.md',
    'docs/帧级分镜与运镜表.csv',
    'docs/角色与表演规范.md',
    'docs/角色资产与表演接口.md',
    'docs/声音脚本与Cue表.md',
    'docs/声音脚本与Cue表.csv',
    'docs/声音资产与混音记录.md',
    'docs/ASSET-01技能筛选与工具调研.md',
    'docs/双语字幕稿.md',
    'docs/风格测试共用规范.md',
    'docs/技能采用记录.md',
    'README.md',
    'reports/阶段交付报告.md',
    'reports/BASE-02补正交付报告.md',
    'reports/ASSET-01交付报告.md',
    'reports/试听与技术验证.md',
    'reports/audio/measurements.json',
    'reports/characters/character-sheet.png',
  ];
  for (const relativePath of required) {
    assert.ok(existsSync(join(root, relativePath)), `缺少交付物：${relativePath}`);
  }
});

test('声音文档不再出现 6 帧淡出/斜坡旧规则', () => {
  const files = ['docs/声音脚本与Cue表.md', 'docs/统一视听基准_V1.1.md', 'src/data/cues.json'];
  for (const relativePath of files) {
    const text = readFileSync(join(root, relativePath), 'utf8');
    assert.ok(!text.includes('330 处 6 帧硬切'), `${relativePath} 仍保留旧硬切写法`);
    assert.ok(!text.includes('用 6 帧斜坡代替硬切'), `${relativePath} 仍保留 6 帧斜坡旧规则`);
  }
  const sound = readFileSync(join(root, 'docs/声音脚本与Cue表.md'), 'utf8');
  assert.ok(sound.includes('5ms'), '声音文档缺少 5ms 防爆音口径');
  assert.ok(sound.includes('330'), '声音文档缺少 330 切断口径');
});

test('风格规范区分叙事约束与风格技术参数', () => {
  const text = readFileSync(join(root, 'docs/风格测试共用规范.md'), 'utf8');
  for (const keyword of ['叙事约束', '风格技术参数', '正交投影', '2D 虚拟摄影机', '参考实现']) {
    assert.ok(text.includes(keyword), `缺少关键词：${keyword}`);
  }
  assert.ok(!text.includes('| 机位 | 22 个关键帧的位置、朝向、fov'), '仍把 22 个关键帧列为固定项');
});

test('没有把工程文件写到上层目录（项目根必须是本目录）', () => {
  const parent = dirname(root);
  assert.ok(existsSync(join(root, 'package.json')));
  assert.ok(!existsSync(join(parent, 'package.json')), '上层目录出现了 package.json，疑似污染项目根');
});
