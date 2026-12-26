import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const edition = process.argv[2];
const editions = {
  demo: { label: 'Free Demo', short: 'Planner Demo', premium: false, theme: '#f8f5ef' },
  buyer: { label: 'Buyer Version', short: 'Life Planner', premium: true, theme: '#f8f5ef' },
  online: { label: 'Mobile Web Version', short: 'Mobile Planner', premium: true, theme: '#f8f5ef' }
};

if (!editions[edition]) {
  console.error('Choose one edition: demo, buyer, or online.');
  process.exit(1);
}

const target = path.resolve(root, 'dist', edition);
if (!target.startsWith(path.resolve(root, 'dist') + path.sep)) throw new Error('Build output escaped dist/.');
const rootIconDir = path.join(root, 'icons');
const settings = editions[edition];

await rm(target, { recursive: true, force: true });
await mkdir(path.join(target, 'icons'), { recursive: true });
for (const filename of ['index.html', 'styles.css', 'app.js', 'icon.svg']) {
  await cp(path.join(root, filename), path.join(target, filename));
}

const config = {
  edition,
  label: settings.label,
  premium: settings.premium,
  buyerUrl: ''
};
await writeFile(path.join(target, 'build-config.js'), `window.PLANNER_BUILD = Object.freeze(${JSON.stringify(config)});\n`);
await writeFile(path.join(target, 'edition.json'), `${JSON.stringify({ edition, label: settings.label }, null, 2)}\n`);

const manifest = {
  id: `paper-petal-${edition}`,
  name: `This Digital Planner Life — ${settings.label}`,
  short_name: settings.short,
  description: `${settings.label}: an ADHD-friendly life planner, budget dashboard and habit tracker.`,
  start_url: './',
  scope: './',
  display: 'standalone',
  display_override: ['standalone', 'minimal-ui'],
  orientation: 'any',
  background_color: settings.theme,
  theme_color: settings.theme,
  categories: ['finance', 'productivity', 'lifestyle'],
  prefer_related_applications: false,
  icons: [
    { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
    { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
  ]
};
await writeFile(path.join(target, 'manifest.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`);

await writeIcon(path.join(target, 'icons', 'icon-192.png'), 192);
await writeIcon(path.join(target, 'icons', 'icon-512.png'), 512);
await writeIcon(path.join(target, 'icons', 'apple-touch-icon.png'), 180);
await mkdir(rootIconDir, { recursive: true });
await writeIcon(path.join(rootIconDir, 'icon-192.png'), 192);
await writeIcon(path.join(rootIconDir, 'icon-512.png'), 512);
await writeIcon(path.join(rootIconDir, 'apple-touch-icon.png'), 180);
const buildHash = createHash('sha256');
for (const filename of ['index.html', 'styles.css', 'app.js', 'build-config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png']) {
  buildHash.update(await readFile(path.join(target, filename)));
}
const buildVersion = buildHash.digest('hex').slice(0, 12);
const swSource = await readFile(path.join(root, 'sw.js'), 'utf8');
const sw = swSource
  .replace("const EDITION = 'buyer';", `const EDITION = '${edition}';`)
  .replace("const BUILD_VERSION = 'source';", `const BUILD_VERSION = '${buildVersion}';`);
await writeFile(path.join(target, 'sw.js'), sw);
console.log(`Built ${settings.label} to ${path.relative(root, target)}`);

async function writeIcon(filename, size) {
  const pixels = Buffer.alloc(size * size * 4);
  const center = size / 2;
  const pointSegmentDistance = (x, y, x1, y1, x2, y2) => {
    const dx = x2 - x1; const dy = y2 - y1;
    const ratio = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - (x1 + ratio * dx), y - (y1 + ratio * dy));
  };
  const colors = { forest: [52, 72, 59], cream: [248, 245, 239], sage: [168, 181, 160], gold: [180, 135, 86] };
  const insideEllipse = (x, y, cx, cy, rx, ry, angle) => {
    const cos = Math.cos(angle); const sin = Math.sin(angle); const dx = x - cx; const dy = y - cy;
    const u = dx * cos + dy * sin; const v = -dx * sin + dy * cos;
    return (u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1;
  };
  const rounded = (x, y, r) => {
    const qx = Math.max(r - x, 0, x - (size - r)); const qy = Math.max(r - y, 0, y - (size - r));
    return qx * qx + qy * qy <= r * r;
  };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const px = x + 0.5; const py = y + 0.5; let color = null;
    if (rounded(px, py, size * 0.19)) color = colors.forest;
    const fx = center; const fy = size * 0.47;
    if (pointSegmentDistance(px, py, fx + size * .02, fy + size * .1, fx + size * .16, fy + size * .33) < size * .014) color = colors.sage;
    if (insideEllipse(px, py, fx + size * .105, fy + size * .245, size * .075, size * .14, -.55)) color = colors.sage;
    if (insideEllipse(px, py, fx - size * .065, fy + size * .17, size * .075, size * .14, .55)) color = colors.sage;
    for (let petal = 0; petal < 5; petal++) {
      const angle = -Math.PI / 2 + petal * Math.PI * 2 / 5;
      const cx = fx + Math.cos(angle) * size * .125; const cy = fy + Math.sin(angle) * size * .125;
      if (insideEllipse(px, py, cx, cy, size * .135, size * .09, angle)) color = colors.cream;
    }
    if (Math.hypot(px - fx, py - fy) <= size * .053) color = colors.gold;
    const index = (y * size + x) * 4;
    if (color) { pixels[index] = color[0]; pixels[index + 1] = color[1]; pixels[index + 2] = color[2]; pixels[index + 3] = 255; }
  }
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
  await writeFile(filename, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', header), pngChunk('IDAT', deflateSync(raw)), pngChunk('IEND', Buffer.alloc(0))]));
}

function pngChunk(name, data) {
  const type = Buffer.from(name); const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4); checksum.writeUInt32BE(crc32(Buffer.concat([type, data])));
  return Buffer.concat([length, type, data, checksum]);
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}
