import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const port = args.includes('--port') ? Number(args[args.indexOf('--port') + 1]) : 4173;
const host = args.includes('--host') ? args[args.indexOf('--host') + 1] : '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.png': 'image/png', '.jpg': 'image/jpeg',
};

if (!Number.isInteger(port) || port < 1 || port > 65535 || !host) {
  throw new Error('Use --port <1-65535> and --host <address>.');
}

const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = path === '/' ? 'index.html' : path.slice(1);
    if (
      !['GET', 'HEAD'].includes(request.method)
      || !(relative === 'index.html' || relative === 'styles.css'
        || relative.startsWith('src/') || relative.startsWith('assets/'))
      || relative.split('/').some(part => part.startsWith('.'))
    ) {
      response.writeHead(404).end('Not found');
      return;
    }
    const file = await realpath(resolve(root, relative));
    if (!file.startsWith(`${root}${sep}`) || !types[extname(file)]) {
      response.writeHead(404).end('Not found');
      return;
    }
    const { size } = await stat(file);
    const headers = {
      'Content-Type': types[extname(file)],
      'Content-Length': size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Accept-Ranges': 'bytes',
    };
    let start = 0;
    let end = size - 1;
    let status = 200;
    if (request.headers.range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
      if (match && (match[1] || match[2])) {
        start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
        end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
      }
      if (
        !match || (!match[1] && !match[2]) || (!match[1] && Number(match[2]) === 0)
        || !Number.isSafeInteger(start) || !Number.isSafeInteger(end)
        || start >= size || end < start
      ) {
        response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      status = 206;
      headers['Content-Length'] = end - start + 1;
      headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    }
    response.writeHead(status, headers);
    if (request.method === 'HEAD' || size === 0) {
      response.end();
      return;
    }
    const stream = createReadStream(file, { start, end });
    stream.on('error', error => {
      console.error('Unable to stream file:', error);
      response.destroy(error);
    });
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
      response.writeHead(404).end('Not found');
    } else if (error instanceof URIError) {
      response.writeHead(400).end('Invalid URL');
    } else {
      console.error(error);
      response.writeHead(500).end('Unable to serve this file');
    }
  }
});

server.listen(port, host, () => console.log(`Workshop ready at http://${host}:${port}`));
