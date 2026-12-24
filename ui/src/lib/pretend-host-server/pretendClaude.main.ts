// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a stand-in for a claude on a host that's asked about its sign-in, which
// PretendHostServer runs: `claude auth status`, which says whether Claude is signed in
// there, and `claude auth login`, which signs it in. It prints what claude 2.1.352 printed
// in a container of the app's in December 2026, but for the links, which are made up, and
// takes any code that's whole (see write).
import type { PageAnswer } from '../../../../host/src/interfaces/PageAnswer.ts';
import type { ProcessEvent, ProcessEventBody } from '../../../../host/src/protocol.ts';
import type { PretendHost } from './interfaces/PretendHost.main.ts';
import { PretendAccount } from './pretendAccount.main.ts';

export class PretendClaude {
  // The value that shows a browser comes from claude's page, and a code that claude's page
  // is to have shown, which signs no one in anywhere.
  private static readonly STATE = 'stand-in';
  private static readonly WRONG_CODE = 'wrong#code';

  // Where claude's page is, without what comes after the ?.
  private static readonly BROWSER_PAGE = 'https://claude.com/cai/oauth/authorize';
  private static readonly CODE_PAGE = 'https://claude.ai/oauth/authorize';

  // The page that says you've signed in.
  private static readonly SIGNED_IN_PAGE = 'https://platform.claude.com/oauth/code/success?app=claude-code';

  private readonly name: string;
  private readonly host: PretendHost;
  private readonly onEvent: (event: ProcessEvent) => void;
  // How many events it has had.
  private events = 0;

  // The claude the app started on host as the process named name. onEvent is told each thing
  // it does.
  constructor(name: string, host: PretendHost, onEvent: (event: ProcessEvent) => void) {
    this.name = name;
    this.host = host;
    this.onEvent = onEvent;
  }

  // Whether it can stand in for a claude started with args.
  static takes(args: string[]) {
    return args[0] === 'auth' && (args[1] === 'status' || args[1] === 'login');
  }

  // Does what claude does with args. With links, it hands on the page it opens in a
  // browser.
  start(args: string[], links: boolean) {
    if (args[1] === 'status') this.sayStatus();
    else this.openPages(links);
  }

  // Takes text you gave it: a code, which it signs Claude in with, unless it isn't whole,
  // when it asks again, or it's WRONG_CODE, when it ends.
  write(text: string) {
    const code = text.trim();
    if (!code.includes('#')) this.tell({ type: 'stderr', data: "That doesn't look like the full code. Copy all of it, including the # in the middle.\n" });
    else if (code === PretendClaude.WRONG_CODE) this.turnAway();
    else this.signIn();
  }

  // Answers the browser that comes back to url, and signs Claude in when it comes from its
  // page.
  visit(url: string): PageAnswer {
    if (new URL(url).searchParams.get('state') !== PretendClaude.STATE) return { status: 400, type: 'text/plain', text: 'Invalid state parameter' };
    this.signIn();
    return { status: 302, location: PretendClaude.SIGNED_IN_PAGE, text: '' };
  }

  kill() {
    this.tell({ type: 'exit', code: null, signal: 'SIGTERM' });
  }

  private sayStatus() {
    const signedIn = this.host.account.isSignedIn();
    const status = signedIn
      ? { loggedIn: true, authMethod: 'claude.ai', apiProvider: 'firstParty', email: PretendAccount.EMAIL, subscriptionType: 'max' }
      : { loggedIn: false, authMethod: 'none', apiProvider: 'firstParty' };
    this.tell({ type: 'stdout', data: `${JSON.stringify(status, null, 2)}\n` });
    this.tell({ type: 'exit', code: signedIn ? 0 : 1, signal: null });
  }

  private openPages(links: boolean) {
    this.tell({ type: 'stdout', data: 'Opening browser to sign in…\n' });
    if (links) this.tell({ type: 'link', url: PretendClaude.pageAt(this.host.page ?? PretendClaude.BROWSER_PAGE, `http://localhost:${this.host.port}/callback`) });
    const codePage = PretendClaude.pageAt(PretendClaude.CODE_PAGE, 'https://platform.claude.com/oauth/code/callback');
    this.tell({ type: 'stdout', data: `If the browser didn't open, visit:\n${codePage}\nPaste code here if prompted > ` });
  }

  private signIn() {
    this.host.account.signIn();
    this.tell({ type: 'stdout', data: 'Login successful.\n' });
    this.tell({ type: 'exit', code: 0, signal: null });
  }

  private turnAway() {
    this.tell({
      type: 'stderr',
      data: "Couldn't log in: That code wasn't accepted. It may be incomplete, expired, already used, or from an earlier sign-in attempt. Sign in again to get a new code.\n",
    });
    this.tell({ type: 'exit', code: 1, signal: null });
  }

  private tell(body: ProcessEventBody) {
    this.onEvent({ process: this.name, seq: ++this.events, ...body });
  }

  // claude's page at address, which sends the browser on to back.
  private static pageAt(address: string, back: string) {
    const page = new URL(address);
    page.search = new URLSearchParams({ code: 'true', client_id: 'stand-in', response_type: 'code', redirect_uri: back, state: PretendClaude.STATE }).toString();
    return page.href;
  }
}
