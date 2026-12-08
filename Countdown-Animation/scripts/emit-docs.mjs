#!/usr/bin/env node
/**
 * 文档生成器：把 src/data/*.json（唯一数据源）导出为 docs/*.csv 与 docs/*.md 中的表格块。
 *
 * 用法：
 *   node scripts/emit-docs.mjs          写入
 *   node scripts/emit-docs.mjs --check  只校验（CI / 测试用），有差异则退出码 1
 *
 * 为什么要有它：帧号、cue 时间、字幕时间戳如果手写两份，必然漂移。
 * 这里保证“文档表格 = 代码数据”完全同源。
 */
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const checkOnly = process.argv.includes('--check');

const readJson = (relativePath) =>
  JSON.parse(readFileSync(join(root, relativePath), 'utf8'));

const timeline = readJson('src/data/timeline.json');
const camera = readJson('src/data/camera.json');
const cues = readJson('src/data/cues.json');
const subtitles = readJson('src/data/subtitles.json');

const fps = timeline.fps;
const sec = (frame) => (frame / fps).toFixed(3);
const secRange = (from, to) => `${sec(from)}–${sec(to + 1)}`;

const quote = (value) => {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

const toCsv = (header, rows) =>
  `${'\uFEFF'}${[header, ...rows].map((row) => row.map(quote).join(',')).join('\r\n')}\r\n`;

const mdCell = (value) => String(value ?? '').replaceAll('|', '\\|').replaceAll('\r', ' ').replaceAll('\n', ' ');

const toMdTable = (header, rows) =>
  [
    `| ${header.map(mdCell).join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.map(mdCell).join(' | ')} |`),
  ].join('\n');

/* ---------- 1. 帧级分镜与运镜表 ---------- */

const shotRows = timeline.shots.map((shot) => [
  shot.id,
  shot.title,
  shot.from,
  shot.to,
  shot.to - shot.from + 1,
  sec(shot.from),
  sec(shot.to + 1),
  shot.camera,
  shot.focus,
  shot.action,
  shot.transitionOut,
  shot.audio,
  shot.freeze,
]);

const shotCsv = toCsv(
  ['shot', 'title', 'from_frame', 'to_frame', 'duration_frames', 'start_sec', 'end_sec', 'camera_move', 'focus', 'action', 'transition_out', 'audio', 'freeze_rule'],
  shotRows,
);

const beatRows = timeline.beats.map((beat) => [
  beat.frame,
  beat.shot,
  `${beat.frame} / ${sec(beat.frame)}s`,
  beat.event,
  beat.kind,
]);

const beatCsv = toCsv(['frame', 'shot', 'timecode', 'event', 'kind'], beatRows);

/* ---------- 2. 运镜关键帧表 ---------- */

const cameraRows = camera.segments.flatMap((segment) =>
  segment.keys.map((key) => [
    segment.shot,
    key.frame,
    sec(key.frame),
    key.pos[0],
    key.pos[1],
    key.pos[2],
    key.target[0],
    key.target[1],
    key.target[2],
    key.fov,
    key.note ?? '',
  ]),
);

const cameraCsv = toCsv(
  ['shot', 'frame', 'timecode', 'pos_x', 'pos_y', 'pos_z', 'target_x', 'target_y', 'target_z', 'fov', 'note'],
  cameraRows,
);

/* ---------- 3. 声音脚本与 Cue 表 ---------- */

const cueRows = cues.cues.map((cue) => [
  cue.id,
  cue.track,
  cue.from,
  cue.to,
  sec(cue.from),
  sec(cue.to + 1),
  ((cue.to + 1 - cue.from) / fps).toFixed(3),
  cue.content,
  cue.role,
  cue.gainStartDb,
  cue.gainEndDb,
  cue.sync,
  cue.license,
  cue.status,
  cue.notes,
]);

const cueCsv = toCsv(
  ['id', 'track', 'from_frame', 'to_frame', 'start_sec', 'end_sec', 'duration_sec', 'content', 'role', 'gain_start_db', 'gain_end_db', 'sync', 'license', 'status', 'notes'],
  cueRows,
);

/* ---------- 4. 双语字幕 ---------- */

const subtitleRows = subtitles.lines.map((line) => [
  line.id,
  line.cueId,
  line.speaker,
  line.from,
  line.to,
  line.startMs,
  line.endMs,
  line.endMs - line.startMs,
  line.zh,
  line.en,
]);

const subtitleCsv = toCsv(
  ['id', 'cue_id', 'speaker', 'from_frame', 'to_frame', 'start_ms', 'end_ms', 'duration_ms', 'zh', 'en'],
  subtitleRows,
);

/* ---------- 5. Markdown 表格块 ---------- */

const blocks = [
  {
    file: 'docs/帧级分镜与运镜表.md',
    marker: 'SHOTS',
    content: toMdTable(
      ['镜头', '时间', '帧区间', '时长', '运镜', '焦点', '动作', '转场', '冻结'],
      timeline.shots.map((shot) => [
        `${shot.id} ${shot.title}`,
        `${sec(shot.from)}–${sec(shot.to + 1)}s`,
        `${shot.from}–${shot.to}`,
        `${shot.to - shot.from + 1}f`,
        shot.camera,
        shot.focus,
        shot.action,
        shot.transitionOut,
        shot.freeze,
      ]),
    ),
  },
  {
    file: 'docs/帧级分镜与运镜表.md',
    marker: 'BEATS',
    content: toMdTable(
      ['帧', '时间', '镜头', '事件', '类型'],
      timeline.beats.map((beat) => [beat.frame, `${sec(beat.frame)}s`, beat.shot, beat.event, beat.kind]),
    ),
  },
  {
    file: 'docs/帧级分镜与运镜表.md',
    marker: 'CAMKEYS',
    content: toMdTable(
      ['镜头', '帧区间', '关键帧', '首帧机位', '末帧机位', '机位位移(m)', 'FOV'],
      camera.segments.map((segment) => {
        const first = segment.keys[0];
        const last = segment.keys[segment.keys.length - 1];
        const dx = last.pos[0] - first.pos[0];
        const dy = last.pos[1] - first.pos[1];
        const dz = last.pos[2] - first.pos[2];
        return [
          segment.shot,
          `${segment.from}–${segment.to - 1}`,
          `${segment.keys.length}`,
          `(${first.pos.join(', ')})`,
          `(${last.pos.join(', ')})`,
          Math.hypot(dx, dy, dz).toFixed(2),
          `${first.fov}→${last.fov}`,
        ];
      }),
    ),
  },
  {
    file: 'docs/声音脚本与Cue表.md',
    marker: 'CUES',
    content: toMdTable(
      ['ID', '轨', '帧区间', '秒', '内容', '音量(dB)', '同步点', '状态'],
      cues.cues.map((cue) => [
        cue.id,
        cue.track,
        `${cue.from}–${cue.to}`,
        `${sec(cue.from)}–${sec(cue.to + 1)}`,
        cue.content,
        `${cue.gainStartDb} → ${cue.gainEndDb}`,
        cue.sync,
        cue.status === 'planned' ? '待制作' : cue.status,
      ]),
    ),
  },
  {
    file: 'docs/双语字幕稿.md',
    marker: 'SUBS',
    content: toMdTable(
      ['ID', '说话人', '帧区间', '时间戳(ms)', '中文', 'English'],
      subtitles.lines.map((line) => [
        line.id,
        line.speaker,
        `${line.from}–${line.to}`,
        `${line.startMs}–${line.endMs}`,
        line.zh,
        line.en,
      ]),
    ),
  },
];

/* ---------- 写入 / 校验 ---------- */

const outputs = [
  ['docs/帧级分镜与运镜表.csv', shotCsv],
  ['docs/帧级事件表.csv', beatCsv],
  ['docs/运镜关键帧表.csv', cameraCsv],
  ['docs/声音脚本与Cue表.csv', cueCsv],
  ['docs/双语字幕稿.csv', subtitleCsv],
];

const failures = [];

for (const [relativePath, content] of outputs) {
  const absolute = join(root, relativePath);
  if (checkOnly) {
    const current = existsSync(absolute) ? readFileSync(absolute, 'utf8') : '';
    if (current.replaceAll('\r\n', '\n') !== content.replaceAll('\r\n', '\n')) failures.push(relativePath);
  } else {
    mkdirSync(dirname(absolute), {recursive: true});
    writeFileSync(absolute, content, 'utf8');
  }
}

for (const block of blocks) {
  const absolute = join(root, block.file);
  const start = `<!-- AUTO:${block.marker}:start -->`;
  const end = `<!-- AUTO:${block.marker}:end -->`;
  const current = existsSync(absolute) ? readFileSync(absolute, 'utf8') : '';
  const pattern = new RegExp(`${start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${end.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
  if (!pattern.test(current)) {
    failures.push(`${block.file}#${block.marker}(missing marker)`);
    continue;
  }
  const next = current.replace(pattern, `${start}\n${block.content}\n${end}`);
  if (checkOnly) {
    if (next !== current) failures.push(`${block.file}#${block.marker}`);
  } else {
    writeFileSync(absolute, next, 'utf8');
  }
}

if (checkOnly && failures.length > 0) {
  console.error(`docs out of sync:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}

console.log(
  checkOnly
    ? `docs check passed (${outputs.length} csv, ${blocks.length} md blocks)`
    : `docs emitted (${outputs.length} csv, ${blocks.length} md blocks)`,
);
