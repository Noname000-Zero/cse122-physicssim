import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('../dist/', import.meta.url)));
const port = Number(process.env.PHYSICSIM_PORT || 5180);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid PHYSICSIM_PORT');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }).end(); return; }
  let file;
  try {
    const pathname = decodeURIComponent((new URL(req.url, 'http://127.0.0.1')).pathname);
    if (!/^\/[a-zA-Z0-9._/-]*$/.test(pathname)) throw Error('Invalid path');
    file = await realpath(resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname)));
    if (!file.startsWith(root + sep) || !types[extname(file)]) throw Error('Invalid file');
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] + '; charset=utf-8', 'Content-Length': bytes.length, 'X-Content-Type-Options':'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    const bytes = await readFile(resolve(root, '404.html'));
    res.writeHead(404, { 'Content-Type':'text/html; charset=utf-8', 'X-Content-Type-Options':'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  }
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(port,'127.0.0.1',()=>console.log('PhysicsSim prototype: http://127.0.0.1:' + port + '/'));

