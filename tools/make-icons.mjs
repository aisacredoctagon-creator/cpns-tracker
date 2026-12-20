// Membuat icons/icon-192.png dan icon-512.png (centang putih di latar biru) tanpa dependensi.
// Jalankan: node tools/make-icons.mjs
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const BG = [0x1b, 0x5f, 0xb0];
const FG = [0xff, 0xff, 0xff];
// Titik centang dalam koordinat 0..1; semuanya di dalam zona aman maskable (tengah 80%).
const PTS = [[0.29, 0.52], [0.44, 0.67], [0.72, 0.35]];
const HALF = 0.055; // setengah lebar goresan

function distToSegment(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function coverage(x, y, size) {
  const n = 4; // supersampling n x n
  let hit = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const px = (x + (i + 0.5) / n) / size, py = (y + (j + 0.5) / n) / size;
      const d = Math.min(distToSegment(px, py, PTS[0], PTS[1]), distToSegment(px, py, PTS[1], PTS[2]));
      if (d <= HALF) hit++;
    }
  }
  return hit / (n * n);
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body) >>> 0);
  return Buffer.concat([len, body, crc]);
}

function png(size) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    const row = y * (size * 3 + 1);
    raw[row] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const a = coverage(x, y, size);
      for (let c = 0; c < 3; c++) raw[row + 1 + x * 3 + c] = Math.round(BG[c] + (FG[c] - BG[c]) * a);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit, RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

const out = (name) => fileURLToPath(new URL(`../icons/${name}`, import.meta.url));
for (const size of [192, 512]) {
  const buf = png(size);
  writeFileSync(out(`icon-${size}.png`), buf);
  console.log(`icon-${size}.png`, buf.length, 'bytes');
}
