import fs from 'node:fs';
import type { OutgoingHttpHeaders } from 'node:http';
import { Readable } from 'node:stream';

// What a site on the mock internet answers a request with: a status, headers, and a body,
// whole or as a stream.
export class SiteAnswer {
  readonly status: number;
  readonly headers: OutgoingHttpHeaders;
  // The body, as a stream: a new one each time for text.
  private readonly body: () => Readable;

  private constructor(status: number, headers: OutgoingHttpHeaders, body: () => Readable) {
    this.status = status;
    this.headers = headers;
    this.body = body;
  }

  // One whose body is text, whole.
  static text(status: number, headers: OutgoingHttpHeaders, text = '') {
    return new SiteAnswer(status, headers, () => Readable.from([Buffer.from(text)]));
  }

  // One whose body is body, a stream.
  static streaming(status: number, headers: OutgoingHttpHeaders, body: Readable) {
    return new SiteAnswer(status, headers, () => body);
  }

  static json(value: unknown, status = 200) {
    return SiteAnswer.text(status, { 'content-type': 'application/json' }, JSON.stringify(value));
  }

  // A page of the title and the text given, in HTML.
  static page(title: string, content: string, status = 200) {
    return SiteAnswer.text(status, { 'content-type': 'text/html; charset=utf-8' }, `<!DOCTYPE html>\n<html lang="en"><title>${title}</title><body>${content}</body></html>\n`);
  }

  // The file at path, as type.
  static file(path: string, type: string, headers: OutgoingHttpHeaders = {}) {
    return SiteAnswer.streaming(200, { 'content-type': type, 'content-length': fs.statSync(path).size, ...headers }, fs.createReadStream(path));
  }

  // The body as a stream, however it was given.
  stream() {
    return this.body();
  }
}
