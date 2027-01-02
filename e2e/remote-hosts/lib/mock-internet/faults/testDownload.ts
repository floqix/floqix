import { Readable } from 'node:stream';
import { SiteAnswer } from '../siteAnswer.ts';
import type { Fault } from './fault.ts';

// A download of FILE, 10 bytes that come in chunks of 4, from a site with a fault, for the
// tests of the faults: what of it came, once it has ended or failed.
export class TestDownload {
  static readonly FILE = Buffer.from('0123456789');

  private readonly chunks: Buffer[] = [];
  private readonly ended: Promise<void>;

  constructor(fault: Fault) {
    this.ended = this.download(fault);
  }

  // All that came, once the download has ended, or the error that it failed with.
  async file() {
    await this.ended;
    return this.received();
  }

  // What has come so far.
  received() {
    return Buffer.concat(this.chunks);
  }

  private async download(fault: Fault) {
    const { FILE } = TestDownload;
    const chunks = [FILE.subarray(0, 4), FILE.subarray(4, 8), FILE.subarray(8)];
    const answer = await fault.answer(async () => SiteAnswer.streaming(200, {}, Readable.from(chunks)));
    // What a stream of a site's answer reads is bytes.
    for await (const chunk of answer.stream()) this.chunks.push(chunk as Buffer);
  }
}
