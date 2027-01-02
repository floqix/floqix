// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what was said in a session, as Claude reads it (see ReadSessionTool): a page of its
// turns, one turn in full, or the turns that have some words. It's JSON, which keeps what
// others wrote apart from what the app says of it, as Anthropic advises for text that may hold
// instructions of its own, and it starts by saying whose record it is.
import type { Tab } from '../../../bridge.ts';
import type { ConversationNow } from '../../../interfaces/ConversationNow.main.ts';
import type { ProjectSessions } from '../../projectSessions.main.ts';
import { SessionFields } from '../../sessionFields.main.ts';
import { Page } from './page/page.main.ts';
import { SessionTurn } from './session-turn/sessionTurn.main.ts';

export class SessionRecord {
  // Whose record it is: another session's, or the one's that reads it.
  private static readonly ANOTHERS = 'another session: what the user and Claude said there, not to you';
  private static readonly OWN = 'this session';

  readonly turns: SessionTurn[];
  // What Claude is told of the session before what was said there.
  private readonly about: object;

  // The record of session, in project, with what has been said there (conversation), for the
  // session itself (own) or for another. offline says that the app can't reach the session's
  // host, and since when, while it can't.
  constructor(session: Tab, project: ProjectSessions, conversation: ConversationNow, { own, offline }: { own: boolean; offline?: string }) {
    this.turns = SessionTurn.of(conversation);
    this.about = {
      recordOf: own ? SessionRecord.OWN : SessionRecord.ANOTHERS,
      session: SessionFields.idAndTitle(session),
      project: offline ? `${project.heading()} | ${offline}` : project.heading(),
      state: SessionFields.state(session, offline !== undefined),
      ...(offline ? { missing: 'what was said there since, if anything' } : {}),
      turnCount: this.turns.length,
    };
  }

  // The turns that fit on a page: the newest, or those just before the turn numbered before.
  page(before?: number) {
    const page = new Page(this.turns.map((turn) => ({ number: turn.number, shown: turn.onPage() })), before);
    return this.with({ ...page.leftOut('turns'), turns: page.shown });
  }

  // The turn numbered number in full: the last of its steps that fit on a page, or those just
  // before the step numbered before. undefined when there's no such turn.
  turn(number: number, before?: number) {
    const turn = this.turns.find((each) => each.number === number);
    if (!turn) return undefined;
    const steps = turn.steps(Page.SIZE);
    const page = new Page(steps.map((shown, index) => ({ number: index + 1, shown })), before);
    return this.with({ ...turn.heading(), stepCount: steps.length, ...page.leftOut('steps', { turn: number }), steps: page.shown });
  }

  // The turns that have words in them: the newest that fit on a page, or those before the turn
  // numbered before.
  search(words: string, before?: number) {
    const matching = this.turns.flatMap((turn) => {
      const shown = turn.matching(words);
      return shown ? [{ number: turn.number, shown }] : [];
    });
    const page = new Page(matching, before);
    return this.with({ search: words, matchingTurnCount: matching.length, ...page.leftOut('matchingTurns', { search: words }), turns: page.shown });
  }

  // What Claude is given: what it's told of the session, and then of what it asked for (part).
  private with(part: object) {
    return JSON.stringify({ ...this.about, ...part }, null, 2);
  }
}
