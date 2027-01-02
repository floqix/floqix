// A mock of the app's container on the local machine, for the tests, which answers each thing
// asked of it as the test says, and keeps what it was asked, in order.
import type { ContainerState } from './container-state/containerState.main.ts';
import { ContainerStates } from './container-state/containerStates.main.ts';
import type { PullLine } from './interfaces/PullLine.main.ts';
import { MockAccount } from '../mock-hosts/mock-host-server/mockAccount.main.ts';
import { MockHostServer } from '../mock-hosts/mock-host-server/mockHostServer.main.ts';
import { LocalContainer } from './localContainer.main.ts';

export class ScriptedLocalContainer extends LocalContainer {
  readonly asked: string[] = [];
  // What it answers each time the container is looked for: whether it's there, or, thrown,
  // what keeps Docker from saying (see failing); and each time the app connects, whether the
  // container answers, or, thrown, what keeps the app from connecting. The last answer stands
  // for every one after it.
  looks: (() => ContainerState)[] = [() => ContainerStates.RUNNING];
  connects: (() => void)[] = [() => {}];
  // The folder that the container has mounted when it's looked for, if any, and whether there's
  // a folder where the app looks for one to mount.
  mount?: string;
  folderIsThere = true;
  // What it says of the download, and then when it ends, once it's let to, and what it fails
  // with then, if anything.
  lines: PullLine[] = [];
  downloadEnds: Promise<void> = Promise.resolve();
  downloadError?: Error;
  // What keeps the container from being created, or started again, if anything does.
  createError?: Error;
  startError?: Error;

  // An answer, for looks or connects, that throws error.
  static failing(error: Error) {
    return () => {
      throw error;
    };
  }

  protected async find(_signal: AbortSignal) {
    this.asked.push('find');
    const look = ScriptedLocalContainer.next(this.looks);
    if (!look) throw new Error('Nothing to answer.');
    return { state: look(), mount: this.mount };
  }

  protected async hasFolder(path: string) {
    this.asked.push(`look for ${path}`);
    return this.folderIsThere;
  }

  protected async downloadImage(onLine: (line: PullLine) => void, signal: AbortSignal) {
    this.asked.push('download');
    signal.addEventListener('abort', () => this.asked.push('download stopped'));
    this.lines.forEach(onLine);
    await this.downloadEnds;
    if (this.downloadError) throw this.downloadError;
  }

  protected async create(_signal: AbortSignal, mount?: string) {
    this.asked.push(mount === undefined ? 'create' : `create with ${mount}`);
    if (this.createError) throw this.createError;
  }

  protected async start(_signal: AbortSignal) {
    this.asked.push('start');
    if (this.startError) throw this.startError;
  }

  async connect() {
    this.asked.push('connect');
    ScriptedLocalContainer.next(this.connects)?.();
    return new MockHostServer({ account: new MockAccount(), port: 0 });
  }

  // The next of answers, or the last again once it's the only one left.
  private static next<Answer>(answers: Answer[]) {
    return answers.length > 1 ? answers.shift() : answers[0];
  }
}
