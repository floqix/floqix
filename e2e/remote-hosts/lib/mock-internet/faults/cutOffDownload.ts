import { Readable } from 'node:stream';
import { SiteAnswer } from '../siteAnswer.ts';
import { Fault } from './fault.ts';

// The connection drops partway through each of the site's downloads, once so many bytes of
// it have come. Anything shorter comes whole.
export class CutOffDownload extends Fault {
  private readonly after: number;

  constructor(after: number) {
    super();
    this.after = after;
  }

  async answer(ask: () => Promise<SiteAnswer>) {
    const whole = await ask();
    return SiteAnswer.streaming(whole.status, whole.headers, Readable.from(this.start(whole.stream())));
  }

  // The start of body, as far as it comes, and then the error that takes the connection
  // with it (see WebServer).
  private async *start(body: Readable) {
    let left = this.after;
    for await (const chunk of body) {
      // What a stream of a site's answer reads is bytes.
      const bytes = chunk as Buffer;
      yield bytes.subarray(0, left);
      left -= bytes.length;
      if (left < 0) throw new Error('The connection drops here.');
    }
  }
}
