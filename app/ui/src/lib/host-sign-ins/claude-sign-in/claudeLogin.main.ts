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
import type { PageResponse } from '../../../../../host/src/protocol/interfaces/PageResponse.ts';
import type { ClaudeCli } from '../../claude-cli/claudeCli.main.ts';
import { ClaudeCliProvider } from '../../claude-cli/claudeCliProvider.main.ts';
import type { HostClient } from '../../host-clients/host-client/hostClient.main.ts';
import { SignInPage } from './signInPage.main.ts';

export class ClaudeLogin {
  // What claude says before why it couldn't sign you in, as its last words.
  private static readonly COULD_NOT = /^couldn't log in:\s*/i;

  private readonly claude: ClaudeCli;
  private readonly forBrowser = Promise.withResolvers<{ page?: SignInPage }>();
  private readonly forCode = Promise.withResolvers<SignInPage>();
  // How the sign-in came out: what went wrong, in words for you (problem), or nothing when
  // Claude is signed in.
  private readonly result = Promise.withResolvers<{ problem?: string }>();
  // What claude has printed, and the last it said on stderr.
  private printed = '';
  private lastError = '';
  // Called with what claude says is wrong with a code, while it waits for another.
  private readonly onRejectedCode: (problem: string) => void;

  // Starts claude's sign-in on the host of client, as soon as the app can reach it.
  // onRejectedCode is told what claude says is wrong with a code you gave, when it takes
  // another.
  constructor(client: HostClient, onRejectedCode: (problem: string) => void) {
    this.onRejectedCode = onRejectedCode;
    this.claude = ClaudeCliProvider.forSignIn(client, 'signin', ['auth', 'login'], { links: true });
    this.claude.on('link', (url) => this.takePage(url, (page) => this.forBrowser.resolve({ page })));
    this.claude.on('noLinks', () => this.forBrowser.resolve({}));
    this.claude.on('stdout', (text) => this.readPrinted(text));
    this.claude.on('stderr', (text) => this.readError(text));
    // Where Claude Code isn't installed, there's nothing to say of the sign-in: claude, asked
    // next whether it's signed in, turns out not to be there (see SavedSignIn).
    this.claude.on('error', (error: NodeJS.ErrnoException) => this.result.resolve(error.code === 'ENOENT' ? {} : { problem: error.message }));
    this.claude.on('close', (code) => this.result.resolve(code === 0 ? {} : { problem: this.lastError || "Claude's sign-in there ended before it had finished." }));
  }

  // The page that redirects the browser back to claude (page), once claude has opened it,
  // or none when none will come, as from a container from before its pages could be opened
  // here.
  browserPage() {
    return this.forBrowser.promise;
  }

  // The page that shows a code, once claude has printed the link to it.
  codePage() {
    return this.forCode.promise;
  }

  // What went wrong (problem), or nothing when Claude is signed in, once it has ended.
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
    this.result.resolve({ problem: "The app didn't open the page to sign in on, as it isn't one of Anthropic's." });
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
