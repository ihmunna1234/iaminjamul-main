// Build-time image pass (dist/ only; source files in public/ untouched):
// 1. Resize/recompress oversized gallery JPEGs in place. Gallery displays at
//    <=~600px and lightbox at <=~1200px, so 1600px max dimension is visually
//    lossless here.
// 2. Generate a WebP twin next to every gallery photo and blog cover image.
//    The gallery/blog <img> tags reference the .webp files (generated here
//    from the committed JPEG/PNG originals, which stay in dist/ as the
//    og:image / fallback copies). Profile/FAQ photos keep their small JPEGs
//    (preload + social cards).
import { readdirSync, statSync, renameSync, existsSync } from 'node:fs';
import sharp from 'sharp';

let before = 0, after = 0, count = 0, webpCount = 0, webpBefore = 0, webpAfter = 0;

async function toWebp(p) {
  const out = p.replace(/\.(jpe?g|png)$/i, '.webp');
  if (out === p) return;
  const size = statSync(p).size;
  await sharp(p, { limitInputPixels: false })
    .rotate()
    .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(out);
  webpCount++;
  webpBefore += size;
  webpAfter += statSync(out).size;
}

// Gallery: recompress oversized JPEGs, then WebP twins for every photo
// except the profile/FAQ JPEGs that are referenced directly.
const galleryDir = 'dist/gallery';
const keepJpeg = new Set(['profile-photo-CKHWKAEt.jpg', 'faq-photo-0RudnkrF.jpg']);
for (const f of readdirSync(galleryDir)) {
  const p = `${galleryDir}/${f}`;
  if (/\.jpe?g$/i.test(f)) {
    const size = statSync(p).size;
    if (size >= 250_000) {
      const tmp = `${p}.tmp.jpg`;
      await sharp(p, { limitInputPixels: false })
        .rotate()
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 82, progressive: true, mozjpeg: true })
        .toFile(tmp);
      renameSync(tmp, p);
      before += size; after += statSync(p).size; count++;
    }
    if (!keepJpeg.has(f)) await toWebp(p);
  } else if (/\.png$/i.test(f)) {
    await toWebp(p);
  }
}

// Blog covers: PNG originals stay for og:image; pages reference the WebP.
const blogDir = 'dist/images/blog';
if (existsSync(blogDir)) {
  for (const f of readdirSync(blogDir)) {
    if (/\.png$/i.test(f)) await toWebp(`${blogDir}/${f}`);
  }
}

console.log(`optimize-images: ${count} images ${(before / 1048576).toFixed(1)}MB -> ${(after / 1048576).toFixed(1)}MB`);
console.log(`optimize-images: ${webpCount} webp twins ${(webpBefore / 1048576).toFixed(1)}MB originals -> ${(webpAfter / 1048576).toFixed(1)}MB webp`);
