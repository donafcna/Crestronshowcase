import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Explicit local manifest; source paths and original prompts never enter the public catalogue.
const app = fileURLToPath(new URL('../', import.meta.url));
const manifestPath = process.argv[2];
if (!manifestPath) throw new Error('Usage: node scripts/import-av-channel.mjs <manifest.json>');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const target = path.join(app, 'public/videos/av-channel');
fs.mkdirSync(target, { recursive: true });
const slug = value => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const run = args => {
  const result = spawnSync(ffmpeg, ['-hide_banner', '-nostdin', ...args], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || 'FFmpeg failed');
  return result;
};
const probe = file => {
  const result = spawnSync(ffmpeg, ['-hide_banner', '-i', file], { encoding: 'utf8' });
  const text = result.stderr || '';
  const duration = text.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const video = text.match(/Video: ([^\r\n]+)/)?.[1];
  const size = video?.match(/\b(\d{2,5})x(\d{2,5})\b/);
  if (!duration || !size) throw new Error(`Video metadata unavailable: ${path.basename(file)}`);
  return { duration: Math.round((+duration[1] * 3600 + +duration[2] * 60 + +duration[3]) * 1000) / 1000, width: +size[1], height: +size[2], audio: /Audio:/.test(text) };
};
const ids = new Set();
const catalogue = [];
const audit = [];
for (const item of manifest.videos) {
  if (!slug(item.id) || ids.has(item.id) || !item.title || !item.variants?.length) throw new Error('Invalid or duplicate video');
  ids.add(item.id);
  const variants = [];
  const variantIds = new Set();
  for (const variant of item.variants) {
    if (!slug(variant.id) || variantIds.has(variant.id)) throw new Error('Invalid variant');
    variantIds.add(variant.id);
    let file, url, originalHash;
    if (variant.existingUrl) {
      if (!/^\/(?:videos|plan3d\/media)\/[a-zA-Z0-9/_.-]+\.mp4$/.test(variant.existingUrl) || variant.existingUrl.includes('..')) throw new Error('Invalid existing URL');
      url = variant.existingUrl;
      file = path.join(app, 'public', url);
      originalHash = hash(file);
    } else {
      if (!path.isAbsolute(variant.source) || path.extname(variant.source).toLowerCase() !== '.mp4') throw new Error('Expected local MP4');
      originalHash = hash(variant.source);
      if (variant.expectedSha256 && variant.expectedSha256 !== originalHash) throw new Error(`Source checksum mismatch: ${item.id}`);
      const original = probe(variant.source);
      const portrait = original.height > original.width;
      const limits = portrait ? [1080, 1920] : [1920, 1080];
      const name = `${item.id}-${variant.id}-${originalHash.slice(0, 10)}.mp4`;
      file = path.join(target, name);
      url = `/videos/av-channel/${name}`;
      if (!fs.existsSync(file)) run(['-loglevel', 'error', '-i', variant.source, '-map', '0:v:0', '-map', '0:a?', '-vf', `scale=w='min(${limits[0]},iw)':h='min(${limits[1]},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2`, '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-sn', '-movflags', '+faststart', '-n', file]);
    }
    const metadata = probe(file);
    const posterName = `${item.id}-${variant.id}-${originalHash.slice(0, 10)}.jpg`;
    const poster = path.join(target, posterName);
    if (!fs.existsSync(poster)) run(['-loglevel', 'error', '-ss', String(Math.min(3, metadata.duration * .25)), '-i', file, '-frames:v', '1', '-vf', 'scale=640:360:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2:color=0x141b27', '-q:v', '3', '-n', poster]);
    const playerPosterName = posterName.replace('.jpg', '-player.jpg');
    const playerPoster = path.join(target, playerPosterName);
    if (!fs.existsSync(playerPoster)) run(['-loglevel', 'error', '-ss', String(Math.min(3, metadata.duration * .25)), '-i', file, '-frames:v', '1', '-vf', 'scale=960:960:force_original_aspect_ratio=decrease', '-q:v', '3', '-n', playerPoster]);
    let captions;
    if (variant.captionSource) {
      const srt = fs.readFileSync(variant.captionSource, 'utf8');
      const name = `${item.id}-${variant.id}-${originalHash.slice(0, 10)}.vtt`;
      fs.writeFileSync(path.join(target, name), 'WEBVTT\n\n' + srt.replace(/^\uFEFF/, '').replace(/(\d\d:\d\d:\d\d),(\d{3})/g, '$1.$2'));
      captions = `/videos/av-channel/${name}`;
    }
    variants.push({ id: variant.id, label: variant.label, url, poster: `/videos/av-channel/${posterName}`, playerPoster: `/videos/av-channel/${playerPosterName}`, ...metadata, bytes: fs.statSync(file).size, sha256: hash(file), captions, burnedCaptions: Boolean(variant.burnedCaptions) });
    audit.push({ video: item.id, variant: variant.id, sourceHash: originalHash, webHash: hash(file), bytes: fs.statSync(file).size });
  }
  catalogue.push({ id: item.id, title: item.title, description: item.description, category: item.category, nature: item.nature, series: item.series || null, published: item.published, tags: item.tags || [], featured: Boolean(item.featured), variants });
}
fs.writeFileSync(path.join(app, 'src/data/avChannel.json'), JSON.stringify(catalogue, null, 2) + '\n');
fs.copyFileSync(manifest.logoSource, path.join(target, 'frequence-tv.svg'));
const report = { films: catalogue.length, formats: catalogue.reduce((sum, video) => sum + video.variants.length, 0), webBytes: audit.reduce((sum, video) => sum + video.bytes, 0), files: audit };
fs.writeFileSync(path.join(path.dirname(manifestPath), 'import-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ films: report.films, formats: report.formats, webMB: Math.round(report.webBytes / 1024 / 1024) }));
