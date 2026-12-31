// What the tests and the image's check keep of the events the server sends them: each
// as it comes (add), in order (events), with a way to wait for those expected (until),
// which fails after ms.
import type { ProcessEvent } from './protocol/interfaces/ProcessEvent.ts';
import { Testing } from './testing.ts';

export class EventRecorder {
  readonly events: ProcessEvent[] = [];
  private readonly waiting = new Set<() => void>();

  add(more: ProcessEvent[]) {
    this.events.push(...more);
    for (const check of this.waiting) check();
  }

  until(done: (events: ProcessEvent[]) => boolean, ms = Testing.WAIT_MS) {
    return new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.waiting.delete(check);
        reject(new Error(`Timed out, with these events: ${JSON.stringify(this.events)}`));
      }, ms);
      const check = () => {
        if (!done(this.events)) return;
        clearTimeout(timer);
        this.waiting.delete(check);
        resolve();
      };
      this.waiting.add(check);
      check();
    });
  }
}
