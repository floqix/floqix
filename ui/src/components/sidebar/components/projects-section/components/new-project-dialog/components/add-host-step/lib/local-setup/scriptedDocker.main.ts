// A stand-in for this computer's Docker, for the tests of LocalSetup, which answers each
// thing asked of it as the test says, and keeps what it was asked, in order.
import type { ContainerState } from '../../../../../../../../../../lib/docker/docker.main.ts';
import type { PullLine } from '../../../../../../../../../../lib/interfaces/PullLine.main.ts';
import { PretendAccount } from '../../../../../../../../../../lib/pretend-host-server/pretendAccount.main.ts';
import { PretendHostServer } from '../../../../../../../../../../lib/pretend-host-server/pretendHostServer.main.ts';

export class ScriptedDocker {
  readonly asked: string[] = [];
  // What it answers each time the container is looked for: whether it's there, or what
  // keeps Docker from saying; and each time the app joins it, with what keeps it from
  // that. The last answer stands for every one after it, and none means the container
  // answers.
  looks: (ContainerState | Error)[] = ['running'];
  joins: (Error | null)[] = [null];
  // What it says of the download, and then what it ends with, once it's let to.
  lines: PullLine[] = [];
  pullEnds: Promise<Error | null> = Promise.resolve(null);
  // What keeps the container from being made, or started again, if anything does.
  unmade: Error | null = null;
  unstarted: Error | null = null;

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
    if (this.unmade) throw this.unmade;
  }

  async start(_signal: AbortSignal) {
    this.asked.push('start');
    if (this.unstarted) throw this.unstarted;
  }

  async connect() {
    this.asked.push('connect');
    const error = ScriptedDocker.next(this.joins);
    if (error) throw error;
    return new PretendHostServer({ account: new PretendAccount(), port: 0 });
  }

  // The next of answers, or the last again once it's the only one left.
  private static next<Answer>(answers: Answer[]) {
    return answers.length > 1 ? answers.shift() : answers[0];
  }
}
