import type { App } from '../../../lib/app/app.ts';

// What the app's dialogs about a host have in common, as you use them: the one that sets it up
// (HostSetupDialog), and the one that updates it (UpdateDialog). Each may have a command for you
// to run on the host, and steps, which can be tried again when they fail.
export abstract class HostDialog {
  protected readonly app: App;

  constructor(app: App) {
    this.app = app;
  }

  // Copies the command to run on the host, once it's there, and gives it.
  async copyCommand() {
    await this.app.click({ selector: 'button:enabled', name: 'Copy' });
    const { text } = await this.app.find({ selector: 'code' });
    return text;
  }

  // Has a step that failed start over.
  async tryAgain() {
    await this.app.click({ selector: 'button:enabled', name: 'Try again' });
  }

  // Closes it, with its ✕.
  async close() {
    await this.app.click({ selector: '[role="dialog"] button', name: 'Close dialog' });
    await this.app.waitUntilGone({ selector: '[role="dialog"]' });
  }
}
