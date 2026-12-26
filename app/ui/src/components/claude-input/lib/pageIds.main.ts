// Runs in the main process (see the top of main.ts): checks the IDs the page sends, as the
// page can't be trusted, and they go on to claude, some on its command line.
import type { ForkPoint } from '../../../lib/bridge.ts';

export class PageIds {
  // An ID the page sends: one of its own crypto.randomUUID()s, which names a run, or a
  // message that claude keeps as the message's ID in the session; or one of claude's, for a
  // session or an entry in it, which are UUIDs too.
  private static readonly UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  // An ID claude gives a subagent's task, as the page sends it back.
  private static readonly TASK_ID = /^[\w-]{1,128}$/;

  // Whether value, from the page, is such an ID: a run's, a message's or a session's.
  static isId(value: unknown): value is string {
    return typeof value === 'string' && PageIds.UUID.test(value);
  }

  // Whether value, from the page, is an ID claude gives a task.
  static isTaskId(value: unknown): value is string {
    return typeof value === 'string' && PageIds.TASK_ID.test(value);
  }

  // Whether value, from the page, is where a session forks from (see ForkPoint). Its IDs go
  // on claude's command line, so they must be IDs and nothing else.
  static isForkPoint(value: unknown): value is ForkPoint {
    return (
      typeof value === 'object' &&
      value !== null &&
      'sessionId' in value &&
      PageIds.isId(value.sessionId) &&
      'at' in value &&
      PageIds.isId(value.at)
    );
  }
}
