import type { DemoFailure } from './demoScenario';
import type { DemoSession } from './interfaces/DemoSession';
import type { DemoTurn } from './interfaces/DemoTurn';

// The sessions on a demo's host, and what becomes of them as it fails and is put right, as the
// app has them today: a message Claude never started on can go again as it was, while a turn it
// was cut off in needs another message. Each change makes another list, which DemoHost keeps.
export class DemoSessionList {
  // What the app sends for you to have Claude go on with a turn it was cut off in.
  private static readonly CONTINUE = 'Continue from where you stopped.';

  private static readonly TASKS = [
    {
      title: 'Fix the login redirect',
      prompt: 'After signing in, people land on the home page instead of the page they came from. Fix it.',
      reply: 'Fixed: the sign-in page now goes back to the page you came from, and a test covers it.',
    },
    {
      title: 'Add an audit log',
      prompt: "Add an audit log of who changes a project's settings.",
      reply: "Added: each change to a project's settings is logged with who made it and when.",
    },
    {
      title: 'Write the release notes',
      prompt: 'Write the release notes for 2.4 from its pull requests.',
      reply: 'The notes for 2.4 are in CHANGELOG.md, grouped into new, changed and fixed.',
    },
    {
      title: 'Speed up the nightly build',
      prompt: 'The nightly build takes 40 minutes. Find out why, and speed it up.',
      reply: 'It takes 14 minutes now: the tests run in parallel, and the image layers are cached.',
    },
  ];

  private readonly sessions: DemoSession[];

  private constructor(sessions: DemoSession[]) {
    this.sessions = sessions;
  }

  // The sessions as failure leaves them. A rejected sign-in stops each at its next request, so
  // the last still works, on a long command that needs none until it ends. While the app can't
  // reach the host, it shows them as it last had them, at work.
  static start(failure: DemoFailure) {
    const rejected = failure === 'sign-in' || failure === 'sign-in-fails';
    return new DemoSessionList(
      DemoSessionList.TASKS.map(({ title, prompt, reply }, index) => {
        const stopped = rejected && index < DemoSessionList.TASKS.length - 1;
        const turn: DemoTurn = {
          prompt,
          reply,
          state: stopped ? 'stopped' : 'working',
          begun: !stopped,
          resent: false,
          why: stopped ? 'sign-in' : undefined,
          startedAt: Date.now() - 95_000,
        };
        return { id: index + 1, title, turns: [turn], unread: false };
      }),
    );
  }

  static turnOf(session: DemoSession): DemoTurn {
    const turn = session.turns.at(-1);
    if (!turn) throw new Error(`${session.title} has no turns.`);
    return turn;
  }

  all() {
    return this.sessions;
  }

  stopped() {
    return this.sessions.filter((session) => DemoSessionList.turnOf(session).state === 'stopped');
  }

  // Those Claude was cut off in, in the middle of a turn, so nothing can go again by itself.
  cutOff() {
    return this.stopped().filter((session) => DemoSessionList.turnOf(session).begun);
  }

  working() {
    return this.sessions.filter((session) => DemoSessionList.turnOf(session).state === 'working');
  }

  // Those that went on after they stopped, whether their message went again or another did.
  wentOn() {
    return this.sessions.filter((session) => session.turns.length > 1 || DemoSessionList.turnOf(session).resent);
  }

  // Once claude has ended there, which cuts off each session Claude worked in.
  interrupted() {
    return this.map((session) => (DemoSessionList.isIn('working', session) ? DemoSessionList.withTurn(session, { state: 'stopped', begun: true, why: 'cut-off' }) : session));
  }

  // Once Claude is signed in: each message it never started on goes again by itself.
  sentAgain() {
    return this.map((session) => (DemoSessionList.isIn('stopped', session) && !DemoSessionList.turnOf(session).begun ? DemoSessionList.again(session) : session));
  }

  // Once you have every stopped session go on: what Claude never started on goes again, and
  // in the rest the app asks it to continue.
  continued() {
    return this.map((session) => {
      if (!DemoSessionList.isIn('stopped', session)) return session;
      return DemoSessionList.turnOf(session).begun ? DemoSessionList.asking(session, DemoSessionList.CONTINUE) : DemoSessionList.again(session);
    });
  }

  // Once you've sent text in the session whose ID is id, or without any, asked it to continue.
  asked(id: number, text = DemoSessionList.CONTINUE) {
    return this.map((session) => (session.id === id ? DemoSessionList.asking(session, text) : session));
  }

  answered(id: number) {
    return this.map((session) => (session.id === id ? { ...DemoSessionList.withTurn(session, { state: 'done' }), unread: true } : session));
  }

  // Once Anthropic has rejected the sign-in that Claude's next request went with.
  rejected(id: number) {
    return this.map((session) => (session.id === id ? DemoSessionList.withTurn(session, { state: 'stopped', why: 'sign-in' }) : session));
  }

  read(id: number) {
    return this.map((session) => (session.id === id && session.unread ? { ...session, unread: false } : session));
  }

  private map(change: (session: DemoSession) => DemoSession) {
    return new DemoSessionList(this.sessions.map(change));
  }

  private static isIn(state: DemoTurn['state'], session: DemoSession) {
    return DemoSessionList.turnOf(session).state === state;
  }

  private static again(session: DemoSession) {
    return DemoSessionList.withTurn(session, { state: 'working', resent: true, startedAt: Date.now() });
  }

  private static asking(session: DemoSession, prompt: string): DemoSession {
    const { reply } = DemoSessionList.turnOf(session);
    return { ...session, unread: false, turns: [...session.turns, { prompt, reply, state: 'working', begun: true, resent: false, startedAt: Date.now() }] };
  }

  private static withTurn(session: DemoSession, turn: Partial<DemoTurn>): DemoSession {
    return { ...session, turns: [...session.turns.slice(0, -1), { ...DemoSessionList.turnOf(session), ...turn }] };
  }
}
