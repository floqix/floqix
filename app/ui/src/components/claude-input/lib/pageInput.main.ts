// Runs in the main process (see the top of main.ts): checks what the page sends, such as an
// ID, as the page can't be trusted, and it goes on to claude, some of it on its command line.
import type { ForkPoint, PermissionDecision } from '../../../lib/bridge.ts';

export class PageInput {
  // An ID the page sends: one of its own crypto.randomUUID()s, which names a run, or a
  // message that claude keeps as the message's ID in the session; or one of claude's, for a
  // session or an entry in it, which are UUIDs too.
  private static readonly UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  // An ID claude gives a subagent's task, as the page sends it back.
  private static readonly TASK_ID = /^[\w-]{1,128}$/;

  // Every answer to a permission request.
  private static readonly DECISIONS: PermissionDecision[] = ['allow', 'allow-session', 'allow-always', 'deny'];

  // Whether value, from the page, is such an ID: a run's, a message's or a session's.
  static isId(value: unknown): value is string {
    return typeof value === 'string' && PageInput.UUID.test(value);
  }

  // Whether value, from the page, is an ID claude gives a task.
  static isTaskId(value: unknown): value is string {
    return typeof value === 'string' && PageInput.TASK_ID.test(value);
  }

  // Whether value, from the page, is where a session forks from (see ForkPoint). Its IDs go
  // on claude's command line, so they must be IDs and nothing else.
  static isForkPoint(value: unknown): value is ForkPoint {
    return (
      typeof value === 'object' &&
      value !== null &&
      'sessionId' in value &&
      PageInput.isId(value.sessionId) &&
      'at' in value &&
      PageInput.isId(value.at)
    );
  }

  // Whether value, from the page, is an answer to a permission request.
  static isDecision(value: unknown): value is PermissionDecision {
    return PageInput.DECISIONS.some((decision) => decision === value);
  }
}
