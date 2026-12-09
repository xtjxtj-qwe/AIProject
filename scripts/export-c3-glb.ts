/**
 * 导出 CHARACTER-03 验证角色为 GLB（含 SkinnedMesh 骨骼与 Morph Target）。
 * 运行：npx tsx scripts/export-c3-glb.ts
 * 产物：assets/models/character03.glb
 */
import {writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {Scene} from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {buildSkeleton} from '../src/character03/skeleton.ts';
import {buildCharacter03} from '../src/character03/body.ts';

// Node 环境缺少 FileReader，GLTFExporter 仅在二进制回读 blob 时用到，提供最小垫片
class FileReaderShim {
  result: ArrayBuffer | null = null;
  onloadend: (() => void) | null = null;
  readAsArrayBuffer(blob: Blob) {
    void blob.arrayBuffer().then((ab) => {
      this.result = ab;
      this.onloadend?.();
    });
  }
}
(globalThis as Record<string, unknown>).FileReader = FileReaderShim;

const skeleton = buildSkeleton();
const build = buildCharacter03(skeleton);
const scene = new Scene();
scene.add(build.mesh);

const exporter = new GLTFExporter();
exporter.parse(
  scene,
  (result) => {
    const outDir = join(process.cwd(), 'assets', 'models');
    mkdirSync(outDir, {recursive: true});
    const outFile = join(outDir, 'character03.glb');
    if (result instanceof ArrayBuffer) {
      writeFileSync(outFile, Buffer.from(result));
    } else {
      writeFileSync(outFile, JSON.stringify(result, null, 2));
    }
    console.log('GLB written:', outFile);
  },
  (err) => {
    console.error('GLB export failed:', err);
    process.exit(1);
  },
  {binary: true},
);
