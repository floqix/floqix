// What the tests and the image's check keep of the events the server sends them, of one process:
// each as it comes (add), in order (events), with what the process printed and how it ended, and
// ways to wait for those expected, which fail after ms.
import { Protocol } from '../protocol/protocol.ts';
import type { ProcessEvent } from '../protocol/interfaces/ProcessEvent.ts';
import { Wait } from './wait.ts';

export class EventRecorder {
  readonly events: ProcessEvent[] = [];
  private readonly waiting = new Set<() => void>();

  add(more: ProcessEvent[]) {
    this.events.push(...more);
    for (const check of this.waiting) check();
  }

  // What the process has printed, a line of JSON at a time, as the mock claude prints.
  printed(): unknown[] {
    const text = this.events.map((event) => (Protocol.isOutput(event) && event.type === 'stdout' ? event.data : '')).join('');
    return text
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  }

  // The event of its end, once it has ended.
  exitEvent() {
    return this.events.find(Protocol.isExit);
  }

  // Resolves once the process has printed count lines.
  untilPrinted(count: number, ms?: number) {
    return this.until(() => this.printed().length === count, ms);
  }

  // Resolves once the process has ended.
  untilEnded(ms?: number) {
    return this.until(() => this.exitEvent() !== undefined, ms);
  }

  // Resolves once done, given the events so far, gives true.
  until(done: (events: ProcessEvent[]) => boolean, ms = Wait.LIMIT_MS) {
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
