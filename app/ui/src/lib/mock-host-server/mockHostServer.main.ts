// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a mock of the host server on a host, joined to the app as docker exec or ssh
// would join it (see ConnectCommand), for an app started with --mock-hosts (see MockHosts) or
// --mock-claude (see MockLocalHostServer), and for the tests of what the app does on a host. It
// answers hello, installs Claude Code where the host has none yet (see MockClaudeInstaller), and
// runs a claude that's asked about its sign-in or its plan's usage (see MockHostClaude). It
// refuses to run any other: a chat on a mock host works with the mock claude (--mock-claude),
// which needs no host. Any page Claude previews there is the same one, and none of its folders is
// in a git repository, so a fork there gets no worktree. Each request it answers has a handler
// (see MockRequestHandlers).
import { setTimeout as sleep } from 'node:timers/promises';
import { PassThrough } from 'node:stream';
import type { ProcessEvent } from '../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import { JsonLines } from '../jsonLines.main.ts';
import type { MockHost } from './interfaces/MockHost.main.ts';
import type { MockRequest } from './interfaces/MockRequest.main.ts';
import { MockRequestHandlers } from './mock-request-handlers/mockRequestHandlers.main.ts';
import type { MockClaudeInstaller } from './mockClaudeInstaller.main.ts';
import type { MockHostClaude } from './mock-host-claude/mockHostClaude.main.ts';

export class MockHostServer {
  // Where the app writes its requests, where the answers come back, and the errors, as a
  // command's input, output and errors are.
  readonly stdin = new PassThrough();
  readonly stdout = new PassThrough();
  readonly stderr = new PassThrough();
  // The requests that come in, a line each, as the app writes them.
  private readonly requests = new JsonLines<MockRequest>();
  private readonly host: MockHost;
  // The claudes and the installers running, by the names the app gave them.
  private readonly claudes = new Map<string, MockHostClaude>();
  private readonly installers = new Map<string, MockClaudeInstaller>();
  private readonly handlers: MockRequestHandlers;

  // The host server on host.
  constructor(host: MockHost) {
    this.host = host;
    this.handlers = new MockRequestHandlers(host, this.claudes, this.installers, (event) => this.tell(event));
    this.stdin.setEncoding('utf8');
    this.stdin.on('data', (chunk: string) => {
      for (const request of this.requests.read(chunk)) void this.take(request);
    });
  }

  // Ends it, as ending the command would: its output ends.
  kill() {
    this.stdout.end();
    this.stderr.end();
    return true;
  }

  // Takes a request that came in, and answers it after a moment, never at once, as nothing
  // over a connection is.
  private async take(request: MockRequest) {
    await sleep(this.host.paceMs ?? 0);
    await this.answer(request);
  }

  // Answers a request as the host server would, once it has the answer, with what the claude
  // it's for does after it. The requests after it don't wait for that.
  private async answer(request: MockRequest) {
    const output = this.handlers.handle(request);
    const answer = output.later ? await output.later : output.answer;
    this.send({ id: request.id, ...answer });
    output.afterReply();
  }

  // Sends the app what a claude, or an installer, did.
  private tell(event: ProcessEvent) {
    if (event.type === 'exit') {
      this.claudes.delete(event.process);
      this.installers.delete(event.process);
    }
    this.send({ method: 'event', params: event });
  }

  private send(message: unknown) {
    this.stdout.write(`${JSON.stringify(message)}\n`);
  }
}
