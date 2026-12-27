import fs from 'node:fs';
import type { OutgoingHttpHeaders } from 'node:http';
import { Readable } from 'node:stream';

// What a site on the mock internet answers a request with: a status, headers, and a body,
// whole or as a stream.
export class Answer {
  readonly status: number;
  readonly headers: OutgoingHttpHeaders;
  readonly body: string | Readable;

  constructor(status: number, headers: OutgoingHttpHeaders, body: string | Readable = '') {
    this.status = status;
    this.headers = headers;
    this.body = body;
  }

  static json(value: unknown, status = 200) {
    return new Answer(status, { 'content-type': 'application/json' }, JSON.stringify(value));
  }

  // A page of the title and the text given, in HTML.
  static page(title: string, content: string, status = 200) {
    return new Answer(status, { 'content-type': 'text/html; charset=utf-8' }, `<!DOCTYPE html>\n<html lang="en"><title>${title}</title><body>${content}</body></html>\n`);
  }

  // The file at path, as type.
  static file(path: string, type: string, headers: OutgoingHttpHeaders = {}) {
    return new Answer(200, { 'content-type': type, 'content-length': fs.statSync(path).size, ...headers }, fs.createReadStream(path));
  }

  // The body as a stream, however it was given.
  stream() {
    return typeof this.body === 'string' ? Readable.from([Buffer.from(this.body)]) : this.body;
  }
}
