import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, relative, dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const digest = x => createHash('sha256').update(x).digest('hex');
const css = ['tokens', 'base', 'shell', 'code', 'lesson', 'extra', 'responsive', 'print'];
function walk(root, path) {
  return readdirSync(join(root, path), { withFileTypes: true })
    .sort((a,b) => a.name < b.name ? -1 : a.name === b.name ? 0 : 1)
    .flatMap(entry => {
      const filename = path + '/' + entry.name;
      if (entry.isDirectory()) return walk(root, filename);
      if (entry.isFile() && filename.endsWith('.mjs')) return [filename];
      throw new Error('Unexpected source file ' + filename);
    });
}

export function buildSite(out, tag = 'main') {
  if (!/^[a-z0-9-]{1,24}$/.test(tag)) throw new Error('Invalid build label');
  const from = p => readFileSync(join(repo, p));
  const text = p => from(p).toString('utf8').replaceAll('\r\n', '\n');
  const sources = new Map(walk(repo, 'src').map(p => [p.substring(4),text(p)]));
  sources.set('site.css', css.map(n => text('styles/' + n + '.css')).join('\n'));
  const files = new Map();
  const ids = {};
  for (const [key, basename, path, ext] of [
    ['ART', 'espresso', 'espresso.png', 'png'], ['CUP', 'cup', 'cup.svg', 'svg'],
    ['FONT', 'cafe', 'fonts/cafe.woff2', 'woff2'], ['MONO', 'mono', 'fonts/mono.woff2', 'woff2']
  ]) {
    const bytes = from('assets/' + path);
    ids[key] = digest(bytes).slice(0, 16);
    files.set('static/' + basename + '.' + ids[key] + '.' + ext, bytes);
  }
  const html = text('index.html');
  ids.BUILD = 'pf-' + digest(JSON.stringify([tag, ids, html, [...sources]])).slice(0, 16);
  function expand(source) {
    return source.replace(/__(ART|CUP|FONT|MONO|BUILD)__/g, (_, key) => ids[key]);
  }
  const prefix = 'builds/' + ids.BUILD + '/';
  for (const [name, content] of sources) files.set(prefix + name, Buffer.from(expand(content)));
  for (const name of ['pretendard', 'jetbrains-mono', 'webapp7']) {
    files.set('licenses/' + name + '.txt', Buffer.from(text('licenses/' + name + '.txt')));
  }
  files.set('summary.pdf', from('summary.pdf'));
  files.set('.nojekyll', Buffer.alloc(0));
  const metadata = {
    buildId: ids.BUILD,
    assets: Object.fromEntries([...files].filter(([name]) => name.startsWith(prefix) || name.startsWith('static/'))
      .map(([name, bytes]) => [name, digest(bytes)]))
  };
  files.set('assets.json', Buffer.from(JSON.stringify(metadata, null, 2) + '\n'));
  files.set('version.json', Buffer.from(JSON.stringify({ buildId: ids.BUILD }) + '\n'));
  files.set('index.html', Buffer.from(expand(html)));
  for (const [name, bytes] of files) {
    const file = join(out, name);
    if (name in metadata.assets && existsSync(file) && digest(readFileSync(file)) !== metadata.assets[name]) {
      throw new Error('Immutable resource has changed at ' + name);
    }
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bytes);
  }
  return metadata;
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = resolve(repo, process.argv[2] ?? 'dist');
  const local = relative(repo, target).split(sep).join('/');
  if (!/^(dist|\.preview\/[a-z0-9-]+)$/.test(local)) throw new Error('Choose dist or .preview/<name>');
  const result = buildSite(target, process.argv[3]);
  console.log(result.buildId, Object.keys(result.assets).length, 'versioned assets in', local);
}
