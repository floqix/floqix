// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: signing Claude in on a host, which takes no terminal there, as the user asked.
// A host has a sign-in of its own, as the local machine's is never copied there (see
// "Signing Claude in" in host/CLAUDE.md, at the repository's root), so the app runs
// claude's own sign-in there (ClaudeLogin), opens its page in the browser here (openPage),
// and you sign in on that page. Then either the browser comes back by itself, and the app
// goes back to claude there for it (BrowserReturn), or the page shows a code, which you
// give the app and it hands to claude: when you ask for that, and when the browser can't
// come back, as with a container of before it could, or when another program here has the
// port. The app sees neither the account's password nor the tokens claude gets, and neither
// keeps nor logs the one-time code it passes on.
//
// Where it has got to (state) is told each time it changes (see onState), and stays here
// rather than in the page, so the dialog and the chats that show it agree, and a page that
// reloads finds it as it was.
import type { SignInState, SignInWay } from '../../bridge.ts';
import type { HostConnection } from '../../host-connection/hostConnection.main.ts';
import { AuthStatus } from './authStatus.main.ts';
import { BrowserReturn } from './browserReturn.main.ts';
import { ClaudeLogin } from './claudeLogin.main.ts';
import type { SignInPage } from './signInPage.main.ts';

// A press on a way to sign in: the way, and the run of claude's sign-in it's for.
type SignInPress = { way: SignInWay; login: ClaudeLogin };

export class ClaudeSignIn {
  // The app's connection to the host.
  readonly connection: HostConnection;
  private readonly openPage: (url: string) => void;
  private readonly onState: (state: SignInState) => void;
  private now: SignInState = { step: 'checking' };
  // claude's sign-in there, while it runs, and what you pressed last.
  private login: ClaudeLogin | undefined;
  private pressed: SignInPress | undefined;
  // What waits for the browser to come back from claude's page, once it's to be opened.
  private back: Promise<BrowserReturn | undefined> | undefined;

  // Signs Claude in on the host connection reaches. openPage opens a page in the browser on
  // the local machine, and onState is told each new state.
  constructor(connection: HostConnection, openPage: (url: string) => void, onState: (state: SignInState) => void) {
    this.connection = connection;
    this.openPage = openPage;
    this.onState = onState;
  }

  // Where it has got to. It's checking until claude there has been asked (see check).
  state() {
    return this.now;
  }

  // Asks claude there whether it's signed in, unless it's being signed in now. While the app
  // can't reach the host, it tries again at once, rather than when it next would by itself.
  check() {
    if (this.busy()) return;
    this.connection.connect();
    this.tell({ step: 'checking' });
    void this.askClaude();
  }

  // claude there has just said it isn't signed in, as in a chat.
  signedOut() {
    if (!this.busy()) this.tell({ step: 'signed-out' });
  }

  // Signs Claude in the way you asked: opens claude's page in the browser, which comes back
  // by itself (browser), or the one that shows a code (code). Asked again, it opens the
  // page again; asked again before the page has come, as with a double click, it opens it
  // once.
  signIn(way: SignInWay) {
    const press = { way, login: this.login ?? this.start() };
    this.pressed = press;
    void (way === 'browser' ? this.openForBrowser(press) : this.openForCode(press));
  }

  // Gives claude the code its page showed you.
  giveCode(code: string) {
    if (!this.login) return;
    this.tell({ step: 'finishing' });
    this.login.giveCode(code);
  }

  // Stops signing in, as when the host goes.
  stop() {
    const login = this.login;
    if (!login) return;
    this.letGo();
    login.stop();
    this.tell({ step: 'signed-out' });
  }

  // Whether claude's sign-in runs there, or has just finished.
  private busy() {
    return this.login !== undefined || this.now.step === 'finishing';
  }

  private start() {
    const login = new ClaudeLogin(this.connection, (problem) => this.codeRejected(problem));
    this.login = login;
    this.tell({ step: 'opening' });
    void login.outcome().then((problem) => this.ended(login, problem));
    return login;
  }

  // Opens the page that sends the browser back, once claude has opened it, or else the one
  // that shows a code, when there's none or the app can't wait for the browser.
  private async openForBrowser(press: SignInPress) {
    const page = await press.login.browserPage();
    if (!this.isLatest(press)) return;
    const back = page && (await this.waitForBrowser(press.login, page));
    if (!this.isLatest(press)) return;
    if (!page || !back) {
      this.signIn('code');
      return;
    }
    this.openPage(page.url);
    this.tell({ step: 'browser' });
  }

  private async openForCode(press: SignInPress) {
    const page = await press.login.codePage();
    if (!this.isLatest(press)) return;
    this.openPage(page.url);
    this.tell({ step: 'code' });
  }

  // Waits for the browser to come back from page, once for each run of claude's sign-in,
  // and has claude there answer it.
  private waitForBrowser(login: ClaudeLogin, page: SignInPage) {
    this.back ??= BrowserReturn.from(page, (url) => this.browserBack(login, url));
    return this.back;
  }

  // The browser has come back, to url, and gets what claude there answers. When the app
  // can't reach the host, or claude rejects the browser's request, the sign-in waits for it
  // again.
  private async browserBack(login: ClaudeLogin, url: string) {
    const before = this.now;
    this.tell({ step: 'finishing' });
    let answer;
    try {
      answer = await login.visit(url);
      return answer;
    } finally {
      const rejected = !answer || answer.status >= 400;
      if (rejected && this.login === login) this.tell(before);
    }
  }

  // claude there says what's wrong with the code you gave (problem), and waits for another.
  // What else it says on its errors isn't about a code.
  private codeRejected(problem: string) {
    if (this.pressed?.way === 'code' && this.now.step === 'finishing') this.tell({ step: 'code', problem });
  }

  // Whether press is what you pressed last, and the sign-in it's for still under way.
  private isLatest(press: SignInPress) {
    return this.pressed === press && this.login === press.login;
  }

  // claude's sign-in has ended there, signed in, or with problem.
  private async ended(login: ClaudeLogin, problem: string | undefined) {
    if (this.login !== login) return;
    this.letGo();
    if (problem !== undefined) {
      this.tell({ step: 'signed-out', problem });
      return;
    }
    this.tell({ step: 'finishing' });
    await this.askClaude();
  }

  // Lets go of claude's sign-in, and waits for the browser no more.
  private letGo() {
    this.login = undefined;
    void this.back?.then((back) => back?.close());
    this.back = undefined;
  }

  // Tells what claude there says of its sign-in, unless another has started meanwhile.
  private async askClaude() {
    const state = await AuthStatus.on(this.connection);
    if (!this.login) this.tell(state);
  }

  private tell(state: SignInState) {
    this.now = state;
    this.onState(state);
  }
}
