// A mock of the local machine's Docker, for the tests of LocalSetup, which answers each
// thing asked of it as the test says, and keeps what it was asked, in order.
import type { ContainerState } from '../../../../../lib/container-state/containerState.main.ts';
import { ContainerStates } from '../../../../../lib/container-state/containerStates.main.ts';
import type { PullLine } from '../../../../../lib/interfaces/PullLine.main.ts';
import { MockAccount } from '../../../../../lib/mockAccount.main.ts';
import { MockHostServer } from '../../../../../lib/mock-host-server/mockHostServer.main.ts';
import type { SetupDocker } from './SetupDocker.main.ts';

export class ScriptedDocker implements SetupDocker {
  readonly asked: string[] = [];
  // What it answers each time the container is looked for: whether it's there, or, thrown,
  // what keeps Docker from saying (see failing); and each time the app connects, whether the
  // container answers, or, thrown, what keeps the app from connecting. The last answer stands
  // for every one after it.
  looks: (() => ContainerState)[] = [() => ContainerStates.RUNNING];
  connects: (() => void)[] = [() => {}];
  // What it says of the download, and then when it ends, once it's let to, and what it fails
  // with then, if anything.
  lines: PullLine[] = [];
  pullEnds: Promise<void> = Promise.resolve();
  pullError?: Error;
  // What keeps the container from being created, or started again, if anything does.
  createError?: Error;
  startError?: Error;

  // An answer, for looks or connects, that throws error.
  static failing(error: Error) {
    return () => {
      throw error;
    };
  }

  async find(_signal: AbortSignal) {
    this.asked.push('find');
    const look = ScriptedDocker.next(this.looks);
    if (!look) throw new Error('Nothing to answer.');
    return look();
  }

  async pull(onLine: (line: PullLine) => void, signal: AbortSignal) {
    this.asked.push('pull');
    signal.addEventListener('abort', () => this.asked.push('pull stopped'));
    this.lines.forEach(onLine);
    await this.pullEnds;
    if (this.pullError) throw this.pullError;
  }

  async create(_signal: AbortSignal) {
    this.asked.push('create');
    if (this.createError) throw this.createError;
  }

  async remove(_signal: AbortSignal) {
    this.asked.push('remove');
  }

  async start(_signal: AbortSignal) {
    this.asked.push('start');
    if (this.startError) throw this.startError;
  }

  async connect() {
    this.asked.push('connect');
    ScriptedDocker.next(this.connects)?.();
    return new MockHostServer({ account: new MockAccount(), port: 0 });
  }

  // The next of answers, or the last again once it's the only one left.
  private static next<Answer>(answers: Answer[]) {
    return answers.length > 1 ? answers.shift() : answers[0];
  }
}
