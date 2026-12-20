// Events as they come (add), kept in order (events), with a way to wait for those
// expected (until), which fails after ms.
import type { ProcessEvent } from './protocol.ts';

export class EventStore {
  readonly events: ProcessEvent[] = [];
  private readonly waiting = new Set<() => void>();

  // add and until are arrow functions, so they still work from an object the store is
  // spread into, as a test's connection is.
  readonly add = (more: ProcessEvent[]) => {
    this.events.push(...more);
    for (const check of this.waiting) check();
  };

  readonly until = (done: (events: ProcessEvent[]) => boolean, ms = 10000) => {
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
  };
}
