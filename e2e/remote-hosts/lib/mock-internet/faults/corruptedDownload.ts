import { Readable } from 'node:stream';
import { Answer } from '../web-server/answer.ts';
import { Fault } from './fault.ts';

// Each of the site's downloads comes whole, but with one byte of it changed, as a faulty
// proxy or disk on the way can leave it: the first after so many bytes. Anything shorter
// comes intact.
export class CorruptedDownload extends Fault {
  private readonly after: number;

  constructor(after = 0) {
    super();
    this.after = after;
  }

  async answer(ask: () => Promise<Answer>) {
    const intact = await ask();
    return Answer.streaming(intact.status, intact.headers, Readable.from(this.changed(intact.stream())));
  }

  private async *changed(body: Readable) {
    let left = this.after;
    for await (const chunk of body) {
      // What a stream of a site's answer reads is bytes, and the copy is this one's to change.
      const bytes = Buffer.from(chunk as Buffer);
      if (left >= 0 && left < bytes.length) bytes[left] ^= 0xff;
      left -= bytes.length;
      yield bytes;
    }
  }
}
