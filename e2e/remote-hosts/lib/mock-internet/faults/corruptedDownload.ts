import { Readable } from 'node:stream';
import { SiteAnswer } from '../siteAnswer.ts';
import { DownloadOffset } from './downloadOffset.ts';
import { Fault } from './fault.ts';

// Each of the site's downloads comes whole, but with one byte of it changed, as a faulty
// proxy or disk on the way can leave it: the first after so many bytes, or, given none, its
// last. Anything shorter comes intact.
//
// The last, as a download that goes on from where an earlier one was cut off skips what that
// one got: containerd asks for the rest, and when the site sends the whole file, as these do,
// it drops its start, with any byte changed there, so Docker's pull would pass.
export class CorruptedDownload extends Fault {
  private readonly after?: number;

  constructor(after?: number) {
    super();
    this.after = after;
  }

  async answer(ask: () => Promise<SiteAnswer>) {
    const intact = await ask();
    const body = intact.stream();
    return SiteAnswer.streaming(intact.status, intact.headers, Readable.from(this.after === undefined ? this.lastChanged(body) : this.changed(body, this.after)));
  }

  private async *changed(body: Readable, after: number) {
    const offset = new DownloadOffset(after);
    for await (const chunk of body) {
      // What a stream of a site's answer reads is bytes, and the copy is this one's to change.
      const bytes = Buffer.from(chunk as Buffer);
      const at = offset.nextIndex(bytes);
      if (at !== undefined) bytes[at] ^= 0xff;
      yield bytes;
    }
  }

  // Each chunk once the next has come, so the last is known when the body ends. What's held
  // back is empty until the first has come, as empty chunks are passed over.
  private async *lastChanged(body: Readable) {
    let held = Buffer.alloc(0);
    for await (const chunk of body) {
      const bytes = chunk as Buffer;
      if (bytes.length === 0) continue;
      if (held.length > 0) yield held;
      held = Buffer.from(bytes);
    }
    if (held.length === 0) return;
    held[held.length - 1] ^= 0xff;
    yield held;
  }
}
