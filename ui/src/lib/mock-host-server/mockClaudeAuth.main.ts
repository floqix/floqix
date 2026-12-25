// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a mock of a claude on a host that's asked about its sign-in, which
// MockHostServer runs: `claude auth status`, which says whether Claude is signed in there,
// and `claude auth login`, which signs it in. It prints what claude 2.1.352 printed in a
// container of the app's in December 2026, but for the links, which are made up, and takes
// any code that's whole (see write).
import { once } from 'node:events';
import net, { type AddressInfo } from 'node:net';
import type { PageResponse } from '../../../../host/src/interfaces/PageResponse.ts';
import type { ProcessEvent, ProcessEventBody } from '../../../../host/src/protocol.ts';
import type { MockHost } from '../interfaces/MockHost.main.ts';
import { MockAccount } from '../mockAccount.main.ts';

export class MockClaudeAuth {
  // The state that shows a callback comes from claude's page, and a code that claude's
  // page is to have shown, which signs no one in anywhere.
  private static readonly STATE = 'mock';
  private static readonly WRONG_CODE = 'wrong#code';

  // The URLs of claude's pages, without their queries.
  private static readonly BROWSER_PAGE = 'https://claude.com/cai/oauth/authorize';
  private static readonly CODE_PAGE = 'https://claude.ai/oauth/authorize';

  // The page that says you've signed in.
  private static readonly SIGNED_IN_PAGE = 'https://platform.claude.com/oauth/code/success?app=claude-code';

  private readonly name: string;
  private readonly host: MockHost;
  private readonly onEvent: (event: ProcessEvent) => void;
  // How many events it has had.
  private events = 0;

  // The claude the app started on host as the process named name. onEvent is told each thing
  // it does.
  constructor(name: string, host: MockHost, onEvent: (event: ProcessEvent) => void) {
    this.name = name;
    this.host = host;
    this.onEvent = onEvent;
  }

  // Whether it mocks a claude started with args.
  static takes(args: string[]) {
    return args[0] === 'auth' && (args[1] === 'status' || args[1] === 'login');
  }

  // Does what claude does with args. With links, it hands on the page it opens in a
  // browser.
  start(args: string[], links: boolean) {
    if (args[1] === 'status') this.sayStatus();
    else void this.openPages(links);
  }

  // Takes text you gave it: a code, which it signs Claude in with, unless it isn't whole,
  // when it asks again, or it's WRONG_CODE, when it ends.
  write(text: string) {
    const code = text.trim();
    if (!code.includes('#')) this.tell({ type: 'stderr', data: "That doesn't look like the full code. Copy all of it, including the # in the middle.\n" });
    else if (code === MockClaudeAuth.WRONG_CODE) this.rejectCode();
    else this.signIn();
  }

  // Answers the page's OAuth callback, at url, and signs Claude in when it comes from
  // claude's page.
  visit(url: string): PageResponse {
    if (new URL(url).searchParams.get('state') !== MockClaudeAuth.STATE) return { status: 400, type: 'text/plain', text: 'Invalid state parameter' };
    this.signIn();
    return { status: 302, location: MockClaudeAuth.SIGNED_IN_PAGE, text: '' };
  }

  kill() {
    this.tell({ type: 'exit', code: null, signal: 'SIGTERM' });
  }

  private sayStatus() {
    const signedIn = this.host.account.isSignedIn();
    const status = signedIn
      ? { loggedIn: true, authMethod: 'claude.ai', apiProvider: 'firstParty', email: MockAccount.EMAIL, subscriptionType: 'max' }
      : { loggedIn: false, authMethod: 'none', apiProvider: 'firstParty' };
    this.tell({ type: 'stdout', data: `${JSON.stringify(status, null, 2)}\n` });
    this.tell({ type: 'exit', code: signedIn ? 0 : 1, signal: null });
  }

  // Opens the page that redirects the browser back to claude, and prints the link to the
  // one that shows a code. As the real one does, it picks the port the browser comes back
  // to only now: one picked any sooner could be another program's by the time the app
  // listens on it.
  private async openPages(links: boolean) {
    const port = this.host.port ?? (await MockClaudeAuth.freePort());
    this.tell({ type: 'stdout', data: 'Opening browser to sign in…\n' });
    if (links) this.tell({ type: 'link', url: MockClaudeAuth.pageAt(this.host.page ?? MockClaudeAuth.BROWSER_PAGE, `http://localhost:${port}/callback`) });
    const codePage = MockClaudeAuth.pageAt(MockClaudeAuth.CODE_PAGE, 'https://platform.claude.com/oauth/code/callback');
    this.tell({ type: 'stdout', data: `If the browser didn't open, visit:\n${codePage}\nPaste code here if prompted > ` });
  }

  private signIn() {
    this.host.account.signIn();
    this.tell({ type: 'stdout', data: 'Login successful.\n' });
    this.tell({ type: 'exit', code: 0, signal: null });
  }

  private rejectCode() {
    this.tell({
      type: 'stderr',
      data: "Couldn't log in: That code wasn't accepted. It may be incomplete, expired, already used, or from an earlier sign-in attempt. Sign in again to get a new code.\n",
    });
    this.tell({ type: 'exit', code: 1, signal: null });
  }

  private tell(body: ProcessEventBody) {
    this.onEvent({ process: this.name, seq: ++this.events, ...body });
  }

  // A port on localhost that nothing listens on.
  private static async freePort() {
    const server = net.createServer().listen(0, '127.0.0.1');
    await once(server, 'listening');
    // As it listens on a port rather than a pipe.
    const { port } = server.address() as AddressInfo;
    server.close();
    await once(server, 'close');
    return port;
  }

  // claude's page at address, which redirects the browser to redirectUri.
  private static pageAt(address: string, redirectUri: string) {
    const page = new URL(address);
    page.search = new URLSearchParams({ code: 'true', client_id: 'mock', response_type: 'code', redirect_uri: redirectUri, state: MockClaudeAuth.STATE }).toString();
    return page.href;
  }
}
