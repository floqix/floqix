import type { App } from '../../lib/app/app.ts';
import type { Browser } from './browser.ts';
import { TextField } from './textField.ts';

// What signs Claude in on a host, as you use it, in the dialog that sets the host up or in a
// chat there (see ClaudeSignInPanel in the app).
export class SignInPanel {
  private readonly app: App;

  constructor(app: App) {
    this.app = app;
  }

  // Signs Claude in on Claude's page in browser, which the app opens. When the page shows a code,
  // as it can't come back to the app by itself, this gives the app that: another test's app, on the
  // same machine, may have the port that it would come back on.
  async signIn(browser: Browser) {
    await this.openPage(browser);
    await browser.authorize();
    if (await browser.showsCode()) await this.giveCode(await browser.code());
  }

  // Has the app open Claude's page, and resolves once browser is there.
  async openPage(browser: Browser) {
    await this.app.click({ selector: 'button:enabled', name: 'Sign in with your browser' });
    await browser.followLink();
  }

  // Signs Claude in on Claude's page in browser, and gives the code that the page then shows,
  // where it can't come back to the app by itself.
  async newCode(browser: Browser) {
    await this.openPage(browser);
    await browser.authorize();
    return browser.code();
  }

  // Gives the app code, as the one that Claude's page showed.
  async giveCode(code: string) {
    await new TextField(this.app, { selector: 'input', name: 'Paste the code' }).fill(code);
    await this.app.click({ selector: 'button[type="submit"]:enabled', name: 'Sign in' });
  }
}
