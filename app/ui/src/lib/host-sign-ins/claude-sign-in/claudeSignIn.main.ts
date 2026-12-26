// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: signing Claude in on a host, which takes no terminal there, as the user asked.
// A host has a sign-in of its own, as the local machine's is never copied there (see
// "Signing Claude in" in app/host/CLAUDE.md, at the repository's root), so the app runs
// claude's own sign-in there (ClaudeLogin), opens its page in the browser here (openPage),
// and you sign in on that page. Then either the page redirects the browser back by
// itself, to its OAuth callback, which the app takes to claude there (CallbackServer), or
// the page shows a code, which you give the app and it hands to claude: when you ask for
// that, and when the callback can't come, as with a container from before it could, or
// when another program here has its port. The app sees neither the account's password nor
// the tokens claude gets, and neither keeps nor logs the one-time authorization code it
// passes on.
//
// A container comes without Claude Code, as the user asked, so this installs it there first
// (install), with Anthropic's own installer (ClaudeInstaller).
//
// claude there says whether it's signed in (AuthStatus), but not whether Anthropic still
// accepts its sign-in, which the app has it find out (SignInVerification). Where that can't
// be told, a chat the sign-in was refused in says more than claude does: Claude counts as
// signed out until you've signed it in again, or Anthropic, or Claude answering in a chat,
// shows that the sign-in works (see RefusedSignIns).
//
// Where it has got to (state) is told each time it changes (see onState), and stays here
// rather than in the page, so the dialog and the chats that show it agree, and a page that
// reloads finds it as it was.
import type { SignInState, SignInWay } from '../../bridge.ts';
import type { HostConnection } from '../../host-clients/host-client/host-connection/hostConnection.main.ts';
import type { RefusedSignIns } from '../../refusedSignIns.main.ts';
import { AuthStatus } from './authStatus.main.ts';
import { CallbackServer } from './callbackServer.main.ts';
import { ClaudeInstaller } from '../../host-clients/host-client/claudeInstaller.main.ts';
import { ClaudeLogin } from './claudeLogin.main.ts';
import type { SignInPage } from './signInPage.main.ts';
import { SignInVerification } from './signInVerification.main.ts';

// A press on a way to sign in: the way, and the run of claude's sign-in it's for.
type SignInPress = { way: SignInWay; login: ClaudeLogin };

export class ClaudeSignIn {
  // The app's connection to the host.
  private readonly connection: HostConnection;
  // The hosts where a chat was refused (see above), this one among them while it holds.
  private readonly refused: RefusedSignIns;
  private readonly openPage: (url: string) => void;
  private readonly onState: (state: SignInState) => void;
  private now: SignInState = { step: 'checking' };
  // Claude Code's installer there, while it runs.
  private installer: ClaudeInstaller | undefined;
  // claude's sign-in there, while it runs, and what you pressed last.
  private login: ClaudeLogin | undefined;
  private pressed: SignInPress | undefined;
  // What waits for the callback of claude's page, once that's to be opened.
  private callbackServer: Promise<CallbackServer | undefined> | undefined;

  // Signs Claude in on the host connection reaches, which refused has while its sign-in was
  // refused in a chat. openPage opens a page in the browser on the local machine, and onState
  // is told each new state.
  constructor(connection: HostConnection, refused: RefusedSignIns, openPage: (url: string) => void, onState: (state: SignInState) => void) {
    this.connection = connection;
    this.refused = refused;
    this.openPage = openPage;
    this.onState = onState;
  }

  // Where it has got to. It's checking until claude there has been asked (see check), or a
  // chat there has shown how it stands.
  state() {
    return this.now;
  }

  // Asks claude there whether it's signed in, and Anthropic whether it accepts the sign-in,
  // unless claude is being installed or signed in now. While the app can't reach the host, it
  // tries again at once, rather than when it next would by itself.
  check() {
    if (this.busy()) return;
    this.connection.connect();
    this.tell({ step: 'checking' });
    void this.askClaude();
  }

  // Installs Claude Code there, unless it's there already, and then asks claude whether it's
  // signed in, as check does.
  async install() {
    if (this.busy()) return;
    this.connection.connect();
    if (this.now.step !== 'not-installed') {
      this.tell({ step: 'checking' });
      const state = await this.signInThere();
      if (this.busy()) return;
      if (state.step !== 'not-installed') {
        this.tell(state);
        return;
      }
    }
    await this.runInstaller();
  }

  // The sign-in there has just failed in a chat: claude isn't signed in, or Anthropic has
  // refused its sign-in, which what watches the host remembers (see HostHealthMonitor).
  signedOut() {
    if (!this.busy()) this.tell({ step: 'signed-out' });
  }

  // Claude has just answered in a chat there, so it's installed and signed in, whatever the
  // app knew of it, as when someone has done that there themselves.
  works() {
    if (!this.busy() && this.now.step !== 'signed-in') this.tell({ step: 'signed-in' });
  }

  // There has just turned out to be no Claude Code there, as in a chat.
  notInstalled() {
    if (!this.busy()) this.tell({ step: 'not-installed' });
  }

  // Signs Claude in the way you asked: opens claude's page in the browser, which comes back
  // by itself (browser), or the one that shows a code (code). Asked again, it opens the
  // page again; asked again before the page has come, as with a double click, it opens it
  // once. While Claude Code is being installed there, there's nothing to sign in yet.
  signIn(way: SignInWay) {
    if (this.installer) return;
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

  // Stops installing Claude Code, or signing it in, as when the host goes.
  stop() {
    const { installer, login } = this;
    this.installer = undefined;
    this.letGo();
    installer?.stop();
    login?.stop();
    if (installer) this.tell({ step: 'not-installed' });
    else if (login) this.tell({ step: 'signed-out' });
  }

  // Whether Claude Code's installer or claude's sign-in runs there, or the sign-in has just
  // finished.
  private busy() {
    return this.installer !== undefined || this.login !== undefined || this.now.step === 'finishing';
  }

  // Runs Claude Code's installer there, and asks claude whether it's signed in once it's
  // installed, as an account signed in before stays so when the container is recreated.
  private async runInstaller() {
    const installer = new ClaudeInstaller(this.connection, (stage) => {
      if (this.installer === installer) this.tell({ step: 'installing', stage });
    });
    this.installer = installer;
    this.tell({ step: 'installing', stage: installer.stage() });
    const problem = await installer.outcome();
    if (this.installer !== installer) return;
    this.installer = undefined;
    if (problem === undefined) await this.askClaude();
    else this.tell({ step: 'not-installed', problem, failedAt: installer.stage() });
  }

  private start() {
    const login = new ClaudeLogin(this.connection, (problem) => this.codeRejected(problem));
    this.login = login;
    this.tell({ step: 'opening' });
    void login.outcome().then((problem) => this.ended(login, problem));
    return login;
  }

  // Opens the page that redirects the browser back, once claude has opened it, or else
  // the one that shows a code, when there's none or the app can't wait for its callback.
  private async openForBrowser(press: SignInPress) {
    const page = await press.login.browserPage();
    if (!this.isLatest(press)) return;
    const server = page && (await this.waitForCallback(press.login, page));
    if (!this.isLatest(press)) return;
    if (!page || !server) {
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

  // Waits for page's callback, once for each run of claude's sign-in, and has claude
  // there answer it.
  private waitForCallback(login: ClaudeLogin, page: SignInPage) {
    this.callbackServer ??= CallbackServer.from(page, (url) => this.answerCallback(login, url));
    return this.callbackServer;
  }

  // The page's callback has come, at url, and the browser gets the response of claude
  // there. When the app can't reach the host, or claude rejects the callback, the sign-in
  // waits for it again.
  private async answerCallback(login: ClaudeLogin, url: string) {
    const before = this.now;
    this.tell({ step: 'finishing' });
    let response;
    try {
      response = await login.visit(url);
      return response;
    } finally {
      const rejected = !response || response.status >= 400;
      if (rejected && this.login === login) this.tell(before);
    }
  }

  // claude there says what's wrong with the code you gave (problem), and waits for another.
  // What else it says on stderr isn't about a code.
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
    this.signInWorks();
    this.tell({ step: 'finishing' });
    await this.askClaude();
  }

  // Lets go of claude's sign-in, and waits for its callback no more.
  private letGo() {
    this.login = undefined;
    void this.callbackServer?.then((server) => server?.close());
    this.callbackServer = undefined;
  }

  // Tells how Claude's sign-in there stands, unless it's being installed or signed in again
  // meanwhile.
  private async askClaude() {
    const state = await this.signInThere();
    if (!this.installer && !this.login) this.tell(state);
  }

  // How Claude's sign-in there stands, as claude says, and as Anthropic does of one it has (see
  // the top of this file). claude is asked again once Anthropic hasn't accepted it, as it
  // removes one that was rejected.
  private async signInThere(): Promise<SignInState> {
    const state = await AuthStatus.on(this.connection);
    if (state.step !== 'signed-in') return state;
    if (await SignInVerification.isAccepted(this.connection)) {
      this.signInWorks();
      return state;
    }
    const since = await AuthStatus.on(this.connection);
    return since.step === 'signed-in' && this.refused.has(this.connection.host.id) ? { step: 'signed-out' } : since;
  }

  // You've just signed in there again, or Anthropic has just accepted the sign-in, so a
  // refusal from before no longer holds.
  private signInWorks() {
    this.refused.remove(this.connection.host.id);
  }

  private tell(state: SignInState) {
    this.now = state;
    this.onState(state);
  }
}
