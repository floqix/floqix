import type { IncomingHttpHeaders, IncomingMessage } from 'node:http';
import { brotliDecompressSync, gunzipSync, zstdDecompressSync } from 'node:zlib';

// A request that came in to the mock internet's web server, whole: its method, its URL, its
// headers and its body, decompressed.
export class SiteRequest {
  // How to decompress a body, by its Content-Encoding, of those that claude sends.
  private static readonly DECOMPRESS = new Map<string, (body: Buffer) => Buffer>([
    ['gzip', gunzipSync],
    ['br', brotliDecompressSync],
    ['zstd', zstdDecompressSync],
  ]);

  readonly method: string;
  readonly url: URL;
  readonly headers: IncomingHttpHeaders;
  readonly body: string;

  private constructor(request: IncomingMessage, body: Buffer) {
    this.method = request.method ?? 'GET';
    this.url = new URL(request.url ?? '/', `https://${request.headers.host}`);
    this.headers = request.headers;
    this.body = (SiteRequest.DECOMPRESS.get(request.headers['content-encoding'] ?? '')?.(body) ?? body).toString('utf8');
  }

  // Reads request to its end.
  static async read(request: IncomingMessage) {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    return new SiteRequest(request, Buffer.concat(chunks));
  }

  // Whether it asks for path at hostname, with method.
  isFor(method: string, hostname: string, path: string) {
    return this.method === method && this.url.hostname === hostname && this.url.pathname === path;
  }
}
