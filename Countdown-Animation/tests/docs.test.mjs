import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

/** 基准文件必须与仓库原文逐字节一致；改动它等于改剧情，必须显式提交并更新此哈希。 */
const BASELINE_SHA256 = 'e52be027cf44af753a3aed649785805df776cfb17d20aac9f2c17697637680a5';

test('统一视听基准与仓库原文逐字节一致', () => {
  const file = join(root, 'docs/统一视听基准_V1.1.md');
  assert.ok(existsSync(file), '缺少基准文件');
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
  assert.equal(hash, BASELINE_SHA256, '基准文件被改动过');
});

test('CSV 与 Markdown 表格和 JSON 数据源同步', () => {
  const output = execFileSync('node', ['scripts/emit-docs.mjs', '--check'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.match(output, /docs check passed/);
});

test('任务书要求的 9 类交付物都在 Countdown-Animation 内', () => {
  const required = [
    'docs/统一视听基准_V1.1.md',
    'docs/帧级分镜与运镜表.md',
    'docs/帧级分镜与运镜表.csv',
    'docs/角色与表演规范.md',
    'docs/声音脚本与Cue表.md',
    'docs/声音脚本与Cue表.csv',
    'docs/双语字幕稿.md',
    'docs/风格测试共用规范.md',
    'docs/技能采用记录.md',
    'README.md',
    'reports/阶段交付报告.md',
  ];
  for (const relativePath of required) {
    assert.ok(existsSync(join(root, relativePath)), `缺少交付物：${relativePath}`);
  }
});

test('没有把工程文件写到上层目录（项目根必须是本目录）', () => {
  const parent = dirname(root);
  assert.ok(existsSync(join(root, 'package.json')));
  assert.ok(!existsSync(join(parent, 'package.json')), '上层目录出现了 package.json，疑似污染项目根');
});
