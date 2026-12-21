import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createUpdateGuard } from '../src/services/update.mjs';
import { Navigation } from '../src/services/navigation.mjs';

const version = id => Response.json({ buildId: id });
const delay = () => new Promise(r => setTimeout(r, 0));
function setup(id = 'A', hostname = 'qa.invalid') {
  const base = 'https://' + hostname + '/tutorial/';
  const saved = new Map();
  const entries = [], calls = [], notes = [];
  const host = Object.assign(new EventTarget(), {
    location: {
      origin: new URL(base).origin, href: base,
      assign: url => entries.push(['assign', url]),
      replace: url => entries.push(['replace', url]),
      reload: () => entries.push(['reload'])
    },
    history: {
      pushState: (_, __, url) => entries.push(['push',url]),
      replaceState: (_, __, url) => entries.push(['replaceState',url])
    },
    document: Object.assign(new EventTarget(), { visibilityState: 'visible' }),
    sessionStorage: { getItem: k => saved.get(k), setItem: (k, v) => saved.set(k, v), removeItem: k => saved.delete(k) }
  });
  const session = { dirty: false, saving: false };
  const state = { id, latest: id };
  host.fetch = async (url, options) => { calls.push([url,options]); return version(state.latest); };
  const config = {
    host, build: id, versionURL: '/tutorial/version.json',
    isDirty: () => session.dirty, isSaving: () => session.saving,
    notify: note => notes.push(note), timeout: 500
  };
  return { base, state, host, session, entries, notes, calls, config };
}

test('the loaded identity cannot be replaced by the startup version check', async () => {
  const c = setup();
  const guard = createUpdateGuard(c.config);
  c.state.latest = 'B';
  assert.equal(await guard.check(), 'pending');
  assert.equal(c.entries.length, 0);
  assert.equal(await guard.navigate('?step=3'), 'document');
  assert.deepEqual(c.entries, [['assign', c.base + '?step=3']]);
  assert.equal(c.calls[0][1].cache, 'no-store');
  assert.equal(c.calls[0][1].redirect, 'error');
  assert.equal(c.calls[0][0], c.base + 'version.json');
  guard.dispose();
});

test('Pages uses new request identities and preserves the full requested route on rollback', async () => {
  const c = setup('B','technoetic.github.io');
  const g = createUpdateGuard(c.config);
  c.state.latest = 'A';
  await g.check();
  await g.navigate('?page=practice&q=3', { replace: true });
  assert.notEqual(c.calls[0][0],c.calls[1][0]);
  assert.equal(c.entries[0][0], 'replace');
  const target = new URL(c.entries[0][1]);
  assert.ok(target.searchParams.has('_pfDoc'));
  target.searchParams.delete('_pfDoc');
  assert.equal(target.href, c.base + '?page=practice&q=3');
  g.dispose();
});

test('an older response cannot undo a newer navigation', async () => {
  const c = setup();
  const screens = [];
  const n = new Navigation('A',c.session,x => screens.push(x),() => {},c.host);
  let slow;
  c.host.fetch = () => new Promise(r => { slow = r; });
  const old = n.go('?step=3');
  c.host.fetch = async () => version('A');
  await n.go('?step=4');
  slow(version('B'));
  await old;
  assert.deepEqual(screens,[true]);
  assert.deepEqual(c.entries,[['push',c.base + '?step=4']]);
  n.dispose();
});

for (const key of ['dirty', 'saving']) {
  test('protects a late ' + key + ' state and allows a clean retry', async () => {
    const c = setup();
    const g = createUpdateGuard(c.config);
    let finish;
    c.host.fetch = () => new Promise(r => { finish = r; });
    const nav = g.navigate('?step=2');
    c.session[key] = true;
    finish(version('B'));
    assert.equal(await nav, 'protected');
    assert.equal(c.entries.length, 0);
    c.session[key] = false;
    c.host.fetch = async () => version('B');
    assert.equal(await g.navigate('?step=2'), 'document');
    g.dispose();
  });
}

test('focus, visibility and BFCache checks never navigate in the background', async () => {
  const c = setup();
  const g = createUpdateGuard(c.config);
  c.state.latest = 'B';
  c.host.dispatchEvent(new Event('focus'));
  c.host.document.dispatchEvent(new Event('visibilitychange'));
  c.host.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
  await delay();
  assert.ok(c.calls.length === 3);
  assert.deepEqual(c.notes,['pending']);
  assert.equal(c.entries.length,0);
  await g.navigate('?step=2');
  assert.equal(c.entries.length,1);
  g.dispose();
  c.host.dispatchEvent(new Event('focus'));
  assert.equal(c.calls.length,4);
});

test('HTTP, MIME, malformed and timed out version responses do not erase progress or force a reload', async () => {
  const c = setup();
  const g = createUpdateGuard({ ...c.config, timeout: 30 });
  for (const fail of [
    async () => new Response('', { status: 503 }),
    async () => new Response('{"buildId":"B"}'),
    async () => new Response('{', { headers: { 'content-type':'application/json' } }),
    async () => Response.json({ buildId: '' }),
    async () => { throw Error('offline'); },
    () => new Promise(() => {})
  ]) {
    c.host.fetch = fail;
    assert.equal(await g.navigate('?step=2'), 'unavailable');
  }
  assert.equal(c.entries.length,0);
  c.host.fetch = async () => version('A');
  assert.equal(await g.navigate('?step=2'), 'client');
  g.dispose();
});

test('a failed lookup has an explicit in-app continuation and a fresh retry path', async () => {
  const c = setup();
  const shown = [];
  const n = new Navigation('A', c.session, x => shown.push(x), () => {}, c.host);
  c.host.fetch = async () => { throw Error('offline'); };
  await n.go('?step=2');
  assert.equal(shown.length, 0);
  n.stayInVersion();
  assert.deepEqual(c.entries,[['push', c.base + '?step=2']]);
  await n.go('?step=3');
  c.host.fetch = async () => version('A');
  await n.retry();
  assert.deepEqual(c.entries.at(-1),['push', c.base + '?step=3']);
  n.dispose();
});

test('sticky old HTML cannot cause a same-release reload loop', async () => {
  const c = setup();
  c.state.latest = 'B';
  const first = createUpdateGuard(c.config);
  await first.navigate('?step=2');
  first.dispose();
  const stale = createUpdateGuard(c.config);
  assert.equal(await stale.navigate('?step=3'), 'stale-entry');
  assert.equal(c.entries.length, 1);
  stale.dispose();
});

test('a previous step with a main fragment is restored on Back', async () => {
  const c = setup();
  const shown = [];
  const nav = new Navigation('A', c.session, () => shown.push(c.host.location.href), () => {}, c.host);
  c.host.location.href = c.base + '?step=1#main';
  c.host.location.hash = '#main';
  c.host.dispatchEvent(new Event('popstate'));
  await delay();
  assert.deepEqual(shown, [c.base + '?step=1#main']);
  assert.deepEqual(c.entries, []);
  nav.dispose();
});

test('BFCache return forgets the outbound destination even when offline', async () => {
  const c = setup();
  const notices = [];
  const nav = new Navigation('A', c.session, () => {}, (...args) => notices.push(args), c.host);
  c.state.latest = 'B';
  await nav.go('?step=2');
  c.host.dispatchEvent(new Event('pagehide'));
  c.host.fetch = async () => { throw Error('offline'); };
  c.host.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
  await delay();
  assert.equal(nav.pending, null);
  assert.deepEqual(notices.at(-1), ['unavailable', false]);
  nav.stayInVersion();
  assert.deepEqual(c.entries, [['assign',c.base + '?step=2']]);
  nav.dispose();
});

test('cross-origin and malformed update destinations are rejected', async () => {
  const c = setup();
  assert.throws(() => createUpdateGuard({ ...c.config, versionURL: '//offsite.invalid/ver' }));
  const g = createUpdateGuard(c.config);
  await assert.rejects(g.navigate('https://unrelated.invalid/start'));
  assert.equal(c.calls.length,0);
  g.dispose();
});
