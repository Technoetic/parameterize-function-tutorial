// Standalone preview harness. Requires the pinned webapp7 v0.6.0
// cache companion and a running Aside session. Never changes a remote.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { buildSite } from './build.mjs';
import { base, serve } from './server.mjs';

const run = promisify(execFile);
const caller = process.argv[2];
if (!caller) throw new Error('Pass the directory containing cachekit/');
const cwd = resolve(caller);
const root = mkdtempSync(join(tmpdir(), 'pf-check-'));
const previews = ['before', 'after'].map((name, i) => {
  const path = join(root, name);
  const site = join(path, base.slice(1));
  mkdirSync(site, { recursive: true });
  const meta = buildSite(site, i ? 'rollout' : 'main');
  return { name, site, path, meta, plan: join(root, name + '.json') };
});
async function gate(...args) {
  try {
    const { stdout } = await run(process.env.PYTHON || 'python',
      ['-I', '-B', 'cachekit/gate.py', ...args], { cwd, timeout: 130000 });
    return JSON.parse(stdout);
  } catch (e) {
    console.error(e.stdout || e.stderr || e.code);
    throw new Error('cachekit ' + args[0] + ' failed');
  }
}

const servers = [];
try {
  for (const [index, { name, meta, path, site, plan }] of previews.entries()) {
    const server = serve(site, previews[1 - index].site);
    servers.push(server);
    await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
    const origin = 'http://127.0.0.1:' + server.address().port;
    const template = join(root, name + '.source.json');
    const assets = Object.keys(meta.assets).filter(k => /\.(mjs|js|css)$/.test(k)).map(k => base + k);
    writeFileSync(template, JSON.stringify({
      schema: 1, origin, build: meta.buildId, entry: base, target: base + '?step=2',
      version: base + 'version.json', assets, api: null, worker: null, draft: false, storage: []
    }));
    const pin = await gate('pin', template, '--root', path, '--out', plan);
    if (pin.status !== 'pinned') throw new Error('Could not pin this build');
  }
  const [a,b] = previews.map(p => p.plan);
  const result = await gate('verify', a, b, '--rollback', a);
  console.log(JSON.stringify(result));
  if (result.status !== 'passed' || result.releaseAllowed !== true || result.rollbackHttp !== 'passed') {
    throw new Error('Incomplete gate');
  }
} finally {
  await Promise.all(servers.map(s => new Promise(resolve => s.close(resolve))));
}
