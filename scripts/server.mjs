import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join, extname, resolve } from 'node:path';
import { buildSite } from './build.mjs';

export const base = '/parameterize-function-tutorial/';
const types = {
  '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf'
};

export function serve(root, previous = null) {
  return createServer(async (req, res) => {
    function fail(status) {
      res.writeHead(status, { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' }).end(String(status));
    }
    if (!['GET', 'HEAD'].includes(req.method)) return fail(405);
    const path = req.url.split('?')[0];
    if (path === '/' || path === base.slice(0,-1)) return res.writeHead(302, { Location: base }).end();
    if (!path.startsWith(base)) return fail(404);
    const key = path.slice(base.length) || 'index.html';
    const immutable = /^(builds|static)\//.test(key);
    if (!/^[a-zA-Z0-9./_-]+$/.test(key) || key.includes('..') || !Object.hasOwn(types,extname(key))) return fail(404);
    try {
      let body;
      try { body = await readFile(join(root, key)); }
      catch (e) {
        if (!previous || !immutable || e.code !== 'ENOENT') throw e;
        body = await readFile(join(previous, key));
      }
      const etag = '"' + createHash('sha256').update(body).digest('hex') + '"';
      const headers = {
        'Content-Type': types[extname(key)], 'ETag': etag, 'X-Content-Type-Options': 'nosniff',
        'Cache-Control': immutable ? 'public, max-age=31536000, immutable'
          : key.endsWith('.json') ? 'no-store' : 'no-cache'
      };
      if (req.headers['if-none-match'] === etag) return res.writeHead(304, headers).end();
      res.writeHead(200, { ...headers, 'Content-Length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch { fail(404); }
  });
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 8924);
  const path = fileURLToPath(new URL('../dist', import.meta.url));
  const build = buildSite(path);
  serve(path).listen(port, '127.0.0.1', () => {
    console.log(build.buildId, 'http://127.0.0.1:' + port + base);
  });
}
