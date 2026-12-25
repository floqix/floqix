// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a mock of the host server on a host, joined to the app as docker exec or ssh
// would join it (see ConnectCommand), for an app started with --mock-hosts (see MockHosts),
// and for the tests of signing Claude in on a host. It answers hello, installs Claude Code
// where the host has none yet (see MockClaudeInstaller), and runs a claude that's asked
// about its sign-in (see MockClaudeAuth). It refuses to run any other: a chat on a mock host
// works with the mock claude (--mock-claude), which needs no host. Any page Claude previews
// there is the same one, PAGE, and none of its folders is in a git repository, so a fork
// there gets no worktree.
import { setTimeout as sleep } from 'node:timers/promises';
import { PassThrough } from 'node:stream';
import type { ProcessEvent } from '../../../../host/src/protocol.ts';
import { HostServerConnection } from '../hostServerConnection.main.ts';
import { JsonLines } from '../jsonLines.main.ts';
import type { MockHost } from './interfaces/MockHost.main.ts';
import type { MockRequest } from './interfaces/MockRequest.main.ts';
import { MockClaudeAuth } from './mockClaudeAuth.main.ts';
import { MockClaudeInstaller } from './mockClaudeInstaller.main.ts';

export class MockHostServer {
  // The page it answers with, whatever file is asked for.
  static readonly PAGE = '<!doctype html><title>Mock page</title><h1>A page on a mock host</h1>';

  // The methods that a host server from before them doesn't have (see old in MockHost).
  private static readonly ADDED_METHODS = ['install', 'previewPage', 'makeWorktree'];

  // Where the app writes its requests, where the answers come back, and the errors, as a
  // command's input, output and errors are.
  readonly stdin = new PassThrough();
  readonly stdout = new PassThrough();
  readonly stderr = new PassThrough();
  // The requests that come in, a line each, as the app writes them.
  private readonly requests = new JsonLines<MockRequest>();
  private readonly host: MockHost;
  // The claudes and the installers running, by the names the app gave them.
  private readonly claudes = new Map<string, MockClaudeAuth>();
  private readonly installers = new Map<string, MockClaudeInstaller>();

  // The host server on host.
  constructor(host: MockHost) {
    this.host = host;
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
    this.answer(request);
  }

  // Answers a request as the host server would, with what the claude it's for does after it.
  private answer({ id, method, params }: MockRequest) {
    const claude = this.claudes.get(params.process ?? '');
    const running = claude ?? this.installers.get(params.process ?? '');
    if (this.host.old && MockHostServer.ADDED_METHODS.includes(method)) this.send({ id, error: { message: `The host server has no method called ${method}.` } });
    else if (method === 'hello') this.send({ id, result: { protocol: HostServerConnection.PROTOCOL_VERSION } });
    else if (method === 'list') this.send({ id, result: { processes: [] } });
    else if (method === 'install') this.install(id, params);
    else if (method === 'start' && this.host.install) this.failToStart(id, params);
    else if (method === 'start' && MockClaudeAuth.takes(params.args ?? [])) this.start(id, params);
    else if (method === 'visit' && claude) this.send({ id, result: claude.visit(params.url ?? '') });
    else if (method === 'write' && claude) {
      this.send({ id, result: {} });
      claude.write(params.data ?? '');
    } else if (method === 'kill' && running) {
      this.send({ id, result: {} });
      running.kill();
    } else if (method === 'previewPage') this.send({ id, result: { html: MockHostServer.PAGE } });
    else if (method === 'forget' || method === 'makeWorktree' || method === 'removeWorktree') this.send({ id, result: {} });
    else {
      this.send({ id, error: { message: 'A mock container (--mock-hosts) runs nothing: start the app with --mock-claude to send messages there.' } });
    }
  }

  // Starts a claude that's asked about its sign-in, as the app asked (params). A host
  // server from before it could hand on the pages claude opens leaves links out of its
  // answer.
  private start(id: MockRequest['id'], { process = '', args = [], links = false }: MockRequest['params']) {
    const claude = new MockClaudeAuth(process, this.host, (event) => this.tell(event));
    this.claudes.set(process, claude);
    const handsLinksOn = links && !this.host.old;
    this.send({ id, result: { seq: 0, input: 0, running: true, ...(handsLinksOn ? { links: true } : {}) } });
    claude.start(args, handsLinksOn);
  }

  // Runs Claude Code's installer, as the app asked (params), which takes no input.
  private install(id: MockRequest['id'], { process = '' }: MockRequest['params']) {
    const installer = new MockClaudeInstaller(process, this.host, (event) => this.tell(event));
    this.installers.set(process, installer);
    this.send({ id, result: { seq: 0, input: 1, running: true } });
    void installer.run();
  }

  // Says that the claude the app asked for (params) couldn't start, as Claude Code isn't
  // installed.
  private failToStart(id: MockRequest['id'], { process = '' }: MockRequest['params']) {
    this.send({ id, result: { seq: 0, input: 0, running: true } });
    this.tell({ process, seq: 1, type: 'error', message: 'spawn claude ENOENT', code: 'ENOENT' });
    this.tell({ process, seq: 2, type: 'exit', code: null, signal: null });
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
