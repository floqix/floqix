import type { SessionResourceUsage } from '../../../../../../../lib/bridge.ts';

// How all of the system's CPU, in percent, or its memory, in bytes (total), is taken up:
// by the session, by the rest of the system, and what's free, which add up to it.
export class SystemUsage {
  readonly session: number;
  readonly rest: number;
  readonly free: number;
  readonly total: number;

  // From what the session uses (session) and what the whole system has in use, the
  // session's among it (inUse). The two are measured apart, a moment from each other, so
  // the session can seem to take more than the system has in use, which is then as much.
  private constructor(session: number, inUse: number, total: number) {
    const used = Math.min(total, Math.max(session, inUse));
    this.session = Math.min(total, session);
    this.rest = used - this.session;
    this.free = total - used;
    this.total = total;
  }

  // The CPU's, as of reading, or undefined when how busy the system was isn't known. What's
  // in use is taken as a whole percent, so the three add up to 100 as they're written too
  // (see FigureFormat.percent).
  static cpu({ session, system }: SessionResourceUsage) {
    if (typeof system.cpu !== 'number') return undefined;
    return new SystemUsage(session.cpu, Math.round(Math.max(session.cpu, system.cpu)), 100);
  }

  // The memory's, as of reading.
  static memory({ session, system }: SessionResourceUsage) {
    return new SystemUsage(session.memory, system.memory - system.availableMemory, system.memory);
  }
}
