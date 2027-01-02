import { Readable } from 'node:stream';
import { TimeLimit } from '../../../../lib/timeLimit.ts';
import { SiteAnswer } from '../siteAnswer.ts';
import { DownloadOffset } from './downloadOffset.ts';
import { Fault } from './fault.ts';

// Each of the site's downloads stops coming partway, once so many bytes of it have come, as
// on a slow connection, until the test has it go on. Anything shorter comes at once.
export class StalledDownload extends Fault {
  // How long a host may take to download that much, in ms.
  private static readonly LONGEST_MS = 120_000;

  private readonly after: number;
  private readonly stalled = Promise.withResolvers<void>();
  private readonly rest = Promise.withResolvers<void>();

  constructor(after: number) {
    super();
    this.after = after;
  }

  // Resolves once a download has stopped.
  untilStalled() {
    return TimeLimit.on(this.stalled.promise, StalledDownload.LONGEST_MS, 'No host had downloaded that much after 2 minutes.');
  }

  // Has the downloads that have stopped go on, and none stop from now on.
  goOn() {
    this.rest.resolve();
  }

  async answer(ask: () => Promise<SiteAnswer>) {
    const whole = await ask();
    return SiteAnswer.streaming(whole.status, whole.headers, Readable.from(this.inTwoParts(whole.stream())));
  }

  private async *inTwoParts(body: Readable) {
    const offset = new DownloadOffset(this.after);
    for await (const chunk of body) {
      // What a stream of a site's answer reads is bytes.
      const bytes = chunk as Buffer;
      if (offset.nextIndex(bytes) !== undefined) {
        this.stalled.resolve();
        await this.rest.promise;
      }
      yield bytes;
    }
  }
}
