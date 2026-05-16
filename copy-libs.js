import { cp, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const SRC = resolve('node_modules/@mediapipe');
const DST = resolve('public/mediapipe');

const files = [
  'camera_utils/camera_utils.js',
  'drawing_utils/drawing_utils.js',
  'hands/hands.js',
  'hands/hands_solution_packed_assets.data',
  'hands/hands.binarypb',
  'hands/hands_solution_packed_assets_loader.js',
  'hands/hands_solution_simd_wasm_bin.data',
  'hands/hands_solution_simd_wasm_bin.js',
  'hands/hands_solution_simd_wasm_bin.wasm',
  'hands/hands_solution_wasm_bin.js',
  'hands/hands_solution_wasm_bin.wasm',
  'hands/hand_landmark_full.tflite',
  'hands/hand_landmark_lite.tflite',
];

if (!existsSync(DST)) await mkdir(DST, { recursive: true });

for (const f of files) {
  const src = resolve(SRC, f);
  const dst = resolve(DST, f);
  const dstDir = dirname(dst);
  if (!existsSync(dstDir)) await mkdir(dstDir, { recursive: true });
  await cp(src, dst);
  console.log(`  ✓ ${f}`);
}

console.log(`\nCopied ${files.length} files → ${DST}`);
