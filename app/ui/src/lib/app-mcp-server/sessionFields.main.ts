// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how a session reads to Claude, in what the app's own MCP server tells it (see
// ListSessionsTool): its ID, its title, what Claude is doing in it, and when its last message
// or answer came.
import type { Tab } from '../bridge.ts';
import type { NamedSession } from '../interfaces/NamedSession.ts';
import type { SessionState } from '../session-state/sessionState.ts';
import { SessionStates } from '../session-state/sessionStates.ts';
import { SessionWords } from '../sessionWords.ts';

export class SessionFields {
  // The states of a session that isn't done: Claude works in it, waits on you there, or will
  // once it's the session's turn.
  private static readonly NOT_DONE: SessionState[] = [SessionStates.ASKING, SessionStates.WAITING, SessionStates.WORKING];

  // The ID that Claude knows the session with the ID sessionId by, such as S-12, as it knows
  // a task by T-12. The app shows it nowhere.
  static displayId(sessionId: number) {
    return `S-${sessionId}`;
  }

  // The ID of the session that Claude knows by displayId, such as 12 for S-12, in capitals or
  // not, or undefined when displayId is no such ID.
  static idOf(displayId: string) {
    const digits = /^S-(\d+)$/i.exec(displayId)?.[1];
    return digits === undefined ? undefined : Number(digits);
  }

  // A session by its ID and its title, such as "S-12: Water the new beds".
  static idAndTitle(session: NamedSession) {
    return `${SessionFields.displayId(session.id)}: ${session.title}`;
  }

  // What Claude is doing in a session, in the words the app shows you (see SessionWords), as
  // Claude is told them. What the app last knew of Claude's work on a host it can't reach
  // (offline) may have changed since.
  static state(session: Tab, offline = false) {
    const state = SessionFields.toClaude(SessionWords.of(session));
    return offline && SessionStates.of(session) === SessionStates.WORKING ? `${state} when last connected` : state;
  }

  // All that state may say.
  static states() {
    return SessionWords.all().map(SessionFields.toClaude);
  }

  // When you last sent a message in a session, or Claude last answered there, whichever came
  // later (a Date.now() time), or undefined before the first.
  static lastMessageAt({ lastMessageAt, answeredAt }: Tab) {
    return lastMessageAt === undefined && answeredAt === undefined ? undefined : Math.max(lastMessageAt ?? 0, answeredAt ?? 0);
  }

  // The sessions with the most recently active first: those that aren't done, however long
  // ago their last message came, and then the rest by their last message or answer.
  static byActivity(sessions: Tab[]) {
    const activeAt = (session: Tab) => (SessionFields.NOT_DONE.includes(SessionStates.of(session)) ? Infinity : (SessionFields.lastMessageAt(session) ?? 0));
    return sessions.toSorted((a, b) => (activeAt(a) === activeAt(b) ? 0 : activeAt(b) - activeAt(a)));
  }

  // The app's words as Claude is told them, who isn't the one they speak to.
  private static toClaude(words: string) {
    return words.replace('your', "the user's");
  }
}
