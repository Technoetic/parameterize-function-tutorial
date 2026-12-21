import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, posix } from 'node:path';
import { tmpdir } from 'node:os';
import { buildSite } from '../scripts/build.mjs';
import { base, serve } from '../scripts/server.mjs';

const temp = mkdtempSync(join(tmpdir(), 'pf-build-'));
const folder = join(temp, 'new');
const other = join(temp, 'prior');
const current = buildSite(folder);
const prior = buildSite(other, 'rollout');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

test('a reproducible entry and every dependency reference the same build', () => {
  assert.deepEqual(buildSite(folder), current);
  assert.notEqual(prior.buildId, current.buildId);
  const html = readFileSync(join(folder, 'index.html'), 'utf8');
  assert.ok(html.includes('name="webapp-build" content="' + current.buildId + '"'));
  assert.deepEqual(JSON.parse(readFileSync(join(folder, 'version.json'))), { buildId: current.buildId });
  assert.ok(html.includes('./builds/' + current.buildId + '/main.mjs'));
  const actual = new Set();
  for (const [name, hash] of Object.entries(current.assets)) {
    const bytes = readFileSync(join(folder, name));
    assert.equal(digest(bytes), hash);
    if (name.startsWith('static/')) {
      assert.ok(name.includes(hash.slice(0,16)));
      continue;
    }
    assert.ok(name.startsWith('builds/' + current.buildId + '/'));
    const str = bytes.toString();
    assert.doesNotMatch(str, /__(BUILD|FONT|CUP|MONO|ART)__/);
    for (const ref of str.matchAll(/from ['"](\.[^'"]+)['"]|url\("([^"]+)"\)/g)) {
      const path = posix.normalize(dirname(name).replaceAll('\\', '/') + '/' + (ref[1] ?? ref[2]));
      assert.ok(current.assets[path], name + ' references ' + path);
      actual.add(path);
    }
  }
  for (const resource of Object.keys(current.assets)) {
    assert.ok(actual.has(resource) || html.includes(resource) || resource.startsWith('static/espresso.'), resource);
  }
});

test('no secrets, offsite scripts or unexpanded IDs enter the HTML', () => {
  const html = readFileSync(join(folder,'index.html'), 'utf8');
  assert.doesNotMatch(html, /__(BUILD|ART|FONT|MONO|CUP)__/);
  assert.doesNotMatch(html, /<(?:link|script)\b[^>]*(?:href|src)="https?:/);
  assert.ok(existsSync(join(folder,'.nojekyll')));
  assert.ok(readFileSync(join(folder,'summary.pdf')).subarray(0,5).equals(Buffer.from('%PDF-')));
  assert.ok(html.includes("connect-src 'self'"));
});

test('both previews revalidate their entry and preserve immutable resources and 404s', async t => {
  for (const [dir, fallback, live, old] of [[folder, other, current, prior], [other, folder, prior, current]]) {
    const server = serve(dir, fallback);
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    t.after(() => server.close());
    const root = 'http://127.0.0.1:' + server.address().port + base;
    for (const target of ['', '?step=4', '?page=practice&q=2', '?page=summary']) {
      const response = await fetch(root + target);
      assert.equal(response.status,200);
      assert.equal(response.headers.get('cache-control'),'no-cache');
      assert.ok((await response.text()).includes(live.buildId));
      assert.equal((await fetch(root + target, { headers: { 'If-None-Match': response.headers.get('etag') } })).status,304);
    }
    for (const target of ['broken.js','api/missing','ghost.svg','builds/oops/main.mjs','data/missing.json']) {
      assert.equal((await fetch(root + target)).status,404,target);
    }
    for (const [file, hash] of Object.entries({ ...live.assets, ...old.assets })) {
      const res = await fetch(root + file);
      assert.equal(res.status,200);
      assert.match(res.headers.get('cache-control'),/immutable/);
      assert.equal(digest(new Uint8Array(await res.arrayBuffer())),hash);
    }
  }
});
