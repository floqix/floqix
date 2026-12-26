// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one run of claude's own sign-in on a host, `claude auth login`, which
// ClaudeSignIn signs Claude in there with. claude opens its page in a browser, which the
// host server hands the app, and waits there for the page's OAuth callback; and it prints
// a link to a page that shows a code instead, and takes the code on stdin.
//
// So this gives the page for each way of signing in (browserPage and codePage) once claude
// has given it, writes claude the code (giveCode) or takes it the callback (visit), and
// says how it came out (outcome). A page that isn't one of Anthropic's ends it (see
// SignInPage).
import type { PageResponse } from '../../../../../host/src/interfaces/PageResponse.ts';
import { HostClaudeCli } from '../../host-clients/host-client/host-claude-cli/hostClaudeCli.main.ts';
import type { HostConnection } from '../../host-clients/host-client/host-connection/hostConnection.main.ts';
import { SignInPage } from './signInPage.main.ts';

// How a sign-in came out: undefined when Claude is signed in, or else what went wrong, in
// words for you.
type LoginProblem = string | undefined;

export class ClaudeLogin {
  // What claude says before why it couldn't sign you in, as its last words.
  private static readonly COULD_NOT = /^couldn't log in:\s*/i;

  private readonly claude: HostClaudeCli;
  private readonly forBrowser = Promise.withResolvers<SignInPage | undefined>();
  private readonly forCode = Promise.withResolvers<SignInPage>();
  private readonly result = Promise.withResolvers<LoginProblem>();
  // What claude has printed, and the last it said on stderr.
  private printed = '';
  private lastError = '';
  // Called with what claude says is wrong with a code, while it waits for another.
  private readonly onRejectedCode: (problem: string) => void;

  // Starts claude's sign-in on the host connection reaches, as soon as the app can reach
  // it. onRejectedCode is told what claude says is wrong with a code you gave, when it
  // takes another.
  constructor(connection: HostConnection, onRejectedCode: (problem: string) => void) {
    this.onRejectedCode = onRejectedCode;
    const folder = HostClaudeCli.folderOn(connection.host);
    this.claude = new HostClaudeCli(connection, connection.newProcessName('signin'), ['auth', 'login'], folder, { links: true });
    this.claude.on('link', (url) => this.takePage(url, (page) => this.forBrowser.resolve(page)));
    this.claude.on('noLinks', () => this.forBrowser.resolve(undefined));
    this.claude.on('stdout', (text) => this.readPrinted(text));
    this.claude.on('stderr', (text) => this.readError(text));
    // Where Claude Code isn't installed, there's nothing to say of the sign-in: claude, asked
    // next whether it's signed in, turns out not to be there (see AuthStatus).
    this.claude.on('error', (error: NodeJS.ErrnoException) => this.result.resolve(error.code === 'ENOENT' ? undefined : error.message));
    this.claude.on('close', (code) => this.result.resolve(code === 0 ? undefined : this.lastError || "Claude's sign-in there ended before it had finished."));
  }

  // The page that redirects the browser back to claude, once claude has opened it, or
  // undefined when none will come, as from a container from before its pages could be
  // opened here.
  browserPage() {
    return this.forBrowser.promise;
  }

  // The page that shows a code, once claude has printed the link to it.
  codePage() {
    return this.forCode.promise;
  }

  // What went wrong, or undefined when Claude is signed in, once it has ended.
  outcome() {
    return this.result.promise;
  }

  // Gives claude the code its page showed you (code), which a copy may have broken over
  // lines.
  giveCode(code: string) {
    this.lastError = '';
    this.claude.write(`${code.replace(/\s+/g, '')}\n`);
  }

  // Takes claude the page's callback, at url, for the browser, and resolves with its
  // response.
  visit(url: string): Promise<PageResponse> {
    return this.claude.visit(url);
  }

  // Ends it before it has finished.
  stop() {
    this.claude.stop();
  }

  // Hands take the page at link, or ends the sign-in when it isn't one of Anthropic's.
  private takePage(link: string, take: (page: SignInPage) => void) {
    const page = SignInPage.of(link);
    if (page) {
      take(page);
      return;
    }
    this.result.resolve("The app didn't open the page to sign in on, as it isn't one of Anthropic's.");
    this.claude.stop();
  }

  private readPrinted(text: string) {
    this.printed += text;
    const link = SignInPage.linkIn(this.printed);
    if (link) this.takePage(link, (page) => this.forCode.resolve(page));
  }

  // Takes what claude said on stderr (text): why it couldn't sign you in, as it ends, or
  // what's wrong with the code you gave, as it waits for another.
  private readError(text: string) {
    const said = text.trim();
    if (!said) return;
    this.lastError = said.replace(ClaudeLogin.COULD_NOT, '');
    if (!ClaudeLogin.COULD_NOT.test(said)) this.onRejectedCode(said);
  }
}
