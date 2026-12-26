import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const editions = ['demo', 'buyer', 'online'];
const common = {};
for (const edition of editions) {
  execFileSync(process.execPath, [path.join(root, 'scripts', 'build.mjs'), edition], { cwd: root, stdio: 'inherit' });
}

for (const edition of editions) {
  const output = path.join(root, 'dist', edition);
  const configJs = await readFile(path.join(output, 'build-config.js'), 'utf8');
  const config = JSON.parse(configJs.replace(/^window\.PLANNER_BUILD = Object\.freeze\(/, '').replace(/\);\s*$/, ''));
  const manifest = JSON.parse(await readFile(path.join(output, 'manifest.webmanifest'), 'utf8'));
  const index = await readFile(path.join(output, 'index.html'), 'utf8');
  const sw = await readFile(path.join(output, 'sw.js'), 'utf8');
  const app = await readFile(path.join(output, 'app.js'), 'utf8');
  const editionMetadata = JSON.parse(await readFile(path.join(output, 'edition.json'), 'utf8'));

  assert(config.edition === edition, `${edition}: build config has the wrong edition.`);
  assert(editionMetadata.edition === edition, `${edition}: edition metadata is missing.`);
  assert(config.premium === (edition !== 'demo'), `${edition}: premium flag is incorrect.`);
  assert(!('cloud' in config) && !('online' in config), `${edition}: build config contains a remote-service option.`);
  assert(manifest.id === `paper-petal-${edition}`, `${edition}: manifest ID is incorrect.`);
  assert(manifest.display === 'standalone' && manifest.scope === './', `${edition}: manifest is not installable.`);
  assert(manifest.icons.some(icon => icon.sizes === '192x192') && manifest.icons.some(icon => icon.sizes === '512x512'), `${edition}: manifest icon sizes are missing.`);
  assert(index.includes('build-config.js') && !index.includes('cloud-auth.js') && index.includes('apple-touch-icon'), `${edition}: app shell is missing local-only or PWA wiring.`);
  const cacheVersion = sw.match(/const BUILD_VERSION = '([a-f0-9]{12})';/);
  assert(sw.includes(`const EDITION = '${edition}'`) && cacheVersion && sw.includes('paper-petal-${EDITION}-${BUILD_VERSION}') && sw.includes('./icons/icon-512.png'), `${edition}: offline cache is not versioned for this build.`);
  const buildHash = createHash('sha256');
  for (const filename of ['index.html', 'styles.css', 'app.js', 'build-config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png']) {
    buildHash.update(await readFile(path.join(output, filename)));
  }
  assert(cacheVersion?.[1] === buildHash.digest('hex').slice(0, 12), `${edition}: offline cache version does not match the shipped assets.`);
  assert(!app.includes('__PLANNER_EDITION__') && !/PlannerCloud|SUPABASE|firebase|fetch\s*\(/i.test(app + index + configJs), `${edition}: a remote data service is present in the local-only build.`);
  for (const icon of manifest.icons) {
    await access(path.join(output, icon.src.replace('./', '')));
    const bytes = await readFile(path.join(output, icon.src.replace('./', '')));
    assert(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `${edition}: ${icon.src} is not a PNG.`);
  }
  await access(path.join(output, 'icons', 'apple-touch-icon.png'));

  for (const filename of ['app.js', 'sw.js', 'build-config.js']) {
    const checked = spawnSync(process.execPath, ['--check', path.join(output, filename)], { encoding: 'utf8' });
    assert(checked.status === 0, `${edition}: ${filename} has a syntax error.\n${checked.stderr}`);
  }
  for (const filename of ['app.js', 'styles.css']) {
    const contents = await readFile(path.join(output, filename), 'utf8');
    if (common[filename] == null) common[filename] = contents;
    else assert(common[filename] === contents, `${edition}: shared file ${filename} differs between builds.`);
  }
  const vercel = JSON.parse(await readFile(path.join(root, `vercel.${edition}.json`), 'utf8'));
  assert(vercel.buildCommand === `npm run build:${edition}`, `${edition}: Vercel build command is incorrect.`);
  assert(vercel.outputDirectory === `dist/${edition}`, `${edition}: Vercel output directory is incorrect.`);
  const csp = vercel.headers.flatMap(rule => rule.headers || []).find(header => header.key === 'Content-Security-Policy')?.value || '';
  assert(csp.includes("connect-src 'self'") && !csp.includes('https:') && !csp.includes('wss:'), `${edition}: deployment allows third-party API connections.`);
  console.log(`PASS ${edition}: build config, PWA assets, shared bundle, and syntax`);
}
console.log('All three edition builds passed smoke checks.');

function assert(condition, message) { if (!condition) throw new Error(message); }
