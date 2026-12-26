// A mock of the local machine's Docker, for the tests of LocalSetup, which answers each
// thing asked of it as the test says, and keeps what it was asked, in order.
import type { ContainerState } from '../../../../../../../../../../lib/docker/docker.main.ts';
import type { PullLine } from '../../../../../../../../../../lib/interfaces/PullLine.main.ts';
import { MockAccount } from '../../../../../../../../../../lib/mockAccount.main.ts';
import { MockHostServer } from '../../../../../../../../../../lib/mock-host-server/mockHostServer.main.ts';

export class ScriptedDocker {
  readonly asked: string[] = [];
  // What it answers each time the container is looked for: whether it's there, or what
  // keeps Docker from saying; and what keeps the app from connecting each time it does.
  // The last answer stands for every one after it, and none means the container answers.
  looks: (ContainerState | Error)[] = ['running'];
  connectErrors: (Error | null)[] = [null];
  // What it says of the download, and then what it ends with, once it's let to.
  lines: PullLine[] = [];
  pullEnds: Promise<Error | null> = Promise.resolve(null);
  // What keeps the container from being created, or started again, if anything does.
  createError: Error | null = null;
  startError: Error | null = null;

  async find(_signal: AbortSignal) {
    this.asked.push('find');
    const answer = ScriptedDocker.next(this.looks);
    if (answer === undefined || answer instanceof Error) throw answer ?? new Error('Nothing to answer.');
    return answer;
  }

  async pull(onLine: (line: PullLine) => void, signal: AbortSignal) {
    this.asked.push('pull');
    signal.addEventListener('abort', () => this.asked.push('pull stopped'));
    this.lines.forEach(onLine);
    const error = await this.pullEnds;
    if (error) throw error;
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
    const error = ScriptedDocker.next(this.connectErrors);
    if (error) throw error;
    return new MockHostServer({ account: new MockAccount(), port: 0 });
  }

  // The next of answers, or the last again once it's the only one left.
  private static next<Answer>(answers: Answer[]) {
    return answers.length > 1 ? answers.shift() : answers[0];
  }
}
