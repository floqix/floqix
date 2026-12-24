import { useEffect, useState, useSyncExternalStore } from 'react';
import type { DemoProjectState } from './interfaces/DemoProjectState';
import type { DemoSession } from './interfaces/DemoSession';
import type { DemoTurn } from './interfaces/DemoTurn';

// A demo's project, website, with five sessions, and a stand-in for Claude that works on a
// message for 8 to 11 seconds. It plays the rules that every option shares:
//
// - With a limit, no more than that many sessions run at once. One you send a message
//   past that waits its turn, first come, first served, and starts by itself.
// - Only a session that runs takes a place. Once it's done, or stops to ask you something,
//   its place goes to the next in line.
// - A session you've answered goes on, or while the project is full, waits its turn ahead
//   of those that haven't started.
// - A new limit applies at once: a higher one lets the next in line start, and a lower one
//   stops nothing that runs.
// - Start now starts a session in line right away, one over the limit.
export class DemoProject {
  static readonly NAME = 'website';
  static readonly FOLDER = '/Users/you/code/website';

  // What you'd send in a session that has an answer already, and what Claude says to it.
  private static readonly FOLLOW_UP = 'Go over it once more, please.';
  private static readonly FOLLOW_UP_REPLY = 'I went over it again, and found nothing to change.';

  // How long Claude works before it asks you, in the session that does.
  private static readonly ASKS_AFTER_MS = 4000;

  private static readonly SESSIONS: Pick<DemoSession, 'title' | 'prompt' | 'reply' | 'worksMs' | 'command'>[] = [
    {
      title: 'Fix login redirect',
      prompt: 'After signing in, take people back to the page they came from.',
      reply: 'Signing in now takes people back to the page they came from, or to the home page when there was none.',
      worksMs: 8000,
    },
    {
      title: 'Test the checkout',
      prompt: 'Write tests for the checkout page.',
      reply: 'The checkout page has 12 tests now, and they all pass.',
      worksMs: 5000,
      command: 'npm test',
    },
    {
      title: 'Speed up images',
      prompt: 'The product photos load slowly. Make them faster.',
      reply: 'Each photo now loads as you scroll to it, at the size it shows at.',
      worksMs: 10000,
    },
    {
      title: 'Rename API routes',
      prompt: 'Rename the API routes to match the docs.',
      reply: 'The routes match the docs now. The old names still work, and lead to the new ones.',
      worksMs: 9000,
    },
    {
      title: 'Update the prices',
      prompt: 'Put the new prices on the pricing page.',
      reply: 'The pricing page has the new prices.',
      worksMs: 11000,
    },
  ];

  private now = DemoProject.atFirst();
  private readonly listeners = new Set<() => void>();
  // What each running session does next, by its ID.
  private readonly timers = new Map<number, number>();

  // The project of the demo that calls it, made once for it, which is drawn again as the
  // project changes.
  static useDemoProject() {
    const [project] = useState(() => new DemoProject());
    useSyncExternalStore(project.subscribe, project.state);
    useEffect(() => project.halt, [project]);
    return project;
  }

  readonly state = () => this.now;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // The session whose chat is open.
  selected() {
    return this.sessionOf(this.now.selectedId);
  }

  // Where a session is in line, counting from 1.
  placeOf(id: number) {
    return this.now.line.indexOf(id) + 1;
  }

  // Opens a session's chat, which marks its answer seen.
  readonly select = (id: number) => {
    this.change({ selectedId: id });
    this.changeSession(id, { unread: false });
  };

  // Changes what's in a session's text box.
  readonly write = (id: number, draft: string) => {
    this.changeSession(id, { draft });
  };

  // Sends a message in a session that has nothing to do.
  readonly send = (id: number, prompt: string) => {
    const session = this.sessionOf(id);
    if (session.doing !== 'nothing') return;
    const turn: DemoTurn = { id: crypto.randomUUID(), prompt, at: Date.now(), allowed: false, stopped: false };
    this.changeSession(id, { draft: '', unread: false, turns: [...session.turns, turn] });
    this.goOn(id);
  };

  // Sends a message in every session that has nothing to do, from the top of the sidebar.
  readonly sendAll = () => {
    for (const { id, turns, prompt } of this.now.sessions) this.send(id, turns.length ? DemoProject.FOLLOW_UP : prompt);
  };

  // Allows what a session asked.
  readonly allow = (id: number) => {
    this.changeLatestTurn(id, { allowed: true });
    this.goOn(id);
  };

  // Stops a session, or denies what it asked. One that hasn't started leaves the line, and
  // its message goes back into its text box.
  readonly stop = (id: number) => {
    const { turns } = this.sessionOf(id);
    const turn = turns.at(-1);
    window.clearTimeout(this.timers.get(id));
    this.leaveLine(id);
    if (turn && turn.startedAt === undefined) this.changeSession(id, { doing: 'nothing', draft: turn.prompt, turns: turns.slice(0, -1) });
    else {
      this.changeSession(id, { doing: 'nothing' });
      this.changeLatestTurn(id, { stopped: true });
    }
    this.letNextIn();
  };

  // Starts a session in line right away, one over the limit.
  readonly startNow = (id: number) => {
    this.work(id);
  };

  readonly setLimit = (limit: number | null) => {
    this.change({ limit });
    this.letNextIn();
  };

  // Puts the project back as it was at first, with no limit.
  readonly startOver = () => {
    this.halt();
    this.change(DemoProject.atFirst());
  };

  private readonly halt = () => {
    for (const timer of this.timers.values()) window.clearTimeout(timer);
    this.timers.clear();
  };

  private static atFirst(): DemoProjectState {
    const sessions = DemoProject.SESSIONS.map(
      (session, index): DemoSession => ({ ...session, id: index + 1, doing: 'nothing', unread: false, draft: session.prompt, turns: [] }),
    );
    return { limit: null, sessions, line: [], selectedId: 1 };
  }

  // Whether another session may work.
  private hasRoom() {
    const { limit, sessions } = this.now;
    return limit === null || sessions.filter((session) => session.doing === 'working').length < limit;
  }

  // Has a session work if there's room, or else wait its turn.
  private goOn(id: number) {
    if (this.hasRoom()) this.work(id);
    else this.wait(id);
  }

  // Puts a session in line: at its end, or once you've answered it, ahead of those that
  // haven't started.
  private wait(id: number) {
    const answered = this.now.line.filter((each) => this.isAnswered(each));
    const others = this.now.line.filter((each) => !this.isAnswered(each));
    this.change({ line: this.isAnswered(id) ? [...answered, id, ...others] : [...answered, ...others, id] });
    this.changeSession(id, { doing: 'waiting' });
  }

  private isAnswered(id: number) {
    return this.sessionOf(id).turns.at(-1)?.allowed ?? false;
  }

  private leaveLine(id: number) {
    this.change({ line: this.now.line.filter((each) => each !== id) });
  }

  // Starts the next in line, for as long as there's room.
  private letNextIn() {
    while (this.now.line.length > 0 && this.hasRoom()) this.work(this.now.line[0]);
  }

  // Has Claude work in a session until it's done, or first until it has to ask you.
  private work(id: number) {
    const { command, worksMs, turns } = this.sessionOf(id);
    const asks = command !== undefined && !this.isAnswered(id);
    this.leaveLine(id);
    this.changeSession(id, { doing: 'working' });
    this.changeLatestTurn(id, { startedAt: turns.at(-1)?.startedAt ?? Date.now() });
    this.timers.set(id, asks ? window.setTimeout(() => this.ask(id), DemoProject.ASKS_AFTER_MS) : window.setTimeout(() => this.finish(id), worksMs));
  }

  private ask(id: number) {
    this.changeSession(id, { doing: 'asking' });
    this.letNextIn();
  }

  private finish(id: number) {
    const { reply, turns } = this.sessionOf(id);
    this.changeSession(id, { doing: 'nothing', unread: id !== this.now.selectedId });
    this.changeLatestTurn(id, { reply: turns.length > 1 ? DemoProject.FOLLOW_UP_REPLY : reply });
    this.letNextIn();
  }

  private sessionOf(id: number) {
    const found = this.now.sessions.find((session) => session.id === id);
    if (!found) throw new Error(`The demo's project has no session ${id}.`);
    return found;
  }

  private changeSession(id: number, changes: Partial<DemoSession>) {
    this.change({ sessions: this.now.sessions.map((session) => (session.id === id ? { ...session, ...changes } : session)) });
  }

  private changeLatestTurn(id: number, changes: Partial<DemoTurn>) {
    const { turns } = this.sessionOf(id);
    this.changeSession(id, { turns: turns.map((turn) => (turn === turns.at(-1) ? { ...turn, ...changes } : turn)) });
  }

  private change(changes: Partial<DemoProjectState>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }
}
