// Build-time: resize/recompress oversized gallery JPEGs in dist/ only.
// Source files in public/ are untouched. Gallery displays at <=~600px and
// lightbox at <=~1200px, so 1600px max dimension is visually lossless here.
import { readdirSync, statSync, renameSync } from 'node:fs';
import sharp from 'sharp';

const dir = 'dist/gallery';
let before = 0, after = 0, count = 0;
for (const f of readdirSync(dir)) {
  if (!/\.jpe?g$/i.test(f)) continue;
  const p = `${dir}/${f}`;
  const size = statSync(p).size;
  if (size < 250_000) continue;
  const tmp = `${p}.tmp.jpg`;
  await sharp(p, { limitInputPixels: false })
    .rotate()
    .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, progressive: true, mozjpeg: true })
    .toFile(tmp);
  renameSync(tmp, p);
  before += size; after += statSync(p).size; count++;
}
console.log(`optimize-images: ${count} images ${(before/1048576).toFixed(1)}MB -> ${(after/1048576).toFixed(1)}MB`);
