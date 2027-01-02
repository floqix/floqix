import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extname, join } from 'node:path';

// A web server for this machine alone, which serves folders of files as GitHub Pages serves the
// website: a URL that ends in / is the index.html in that folder.
export class LocalServer {
  private static readonly TYPES = new Map([
    ['.html', 'text/html; charset=utf-8'],
    ['.css', 'text/css; charset=utf-8'],
    ['.js', 'text/javascript; charset=utf-8'],
    ['.json', 'application/json'],
    ['.txt', 'text/plain; charset=utf-8'],
    ['.svg', 'image/svg+xml'],
    ['.webp', 'image/webp'],
    ['.png', 'image/png'],
    ['.ico', 'image/x-icon'],
    ['.woff2', 'font/woff2'],
  ]);

  private readonly folders: string[];

  // The first of the folders that has a file is the one that serves it.
  constructor(folders: string[]) {
    this.folders = folders;
  }

  listen(port: number) {
    createServer(this.answer).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/docs/`));
  }

  private readonly answer = (request: IncomingMessage, response: ServerResponse) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    const path = join('/', decodeURIComponent(pathname), pathname.endsWith('/') ? 'index.html' : '');
    const file = this.folders.map((folder) => join(folder, path)).find((each) => existsSync(each) && statSync(each).isFile());
    if (!file) {
      response.writeHead(404).end('Not found');
      return;
    }
    response.writeHead(200, { 'Content-Type': LocalServer.TYPES.get(extname(file)) ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    createReadStream(file).pipe(response);
  };
}
