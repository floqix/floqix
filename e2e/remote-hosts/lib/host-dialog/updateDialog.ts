import type { App } from '../../../lib/app/app.ts';
import { HostDialog } from './hostDialog.ts';

// The dialog that updates the host server on a host, as you use it, which Update to opens on
// the Hosts page once a newer version has come out.
export class UpdateDialog extends HostDialog {
  // How long it may take to say something, in ms: it says that a host hasn't come back only a
  // minute after that restarted.
  private static readonly LONGEST_MS = 180_000;

  // Opens it, on the Hosts page of app, for the host called name there, once the app has found
  // that version is out.
  static async open(app: App, name: string, version: string) {
    await app.click({ selector: 'nav button', pattern: /^Hosts/ });
    await app.click({ selector: 'td button', name: `Update ${name} to ${version}` });
    return new UpdateDialog(app);
  }

  // Has the host update itself.
  async update() {
    await this.app.click({ selector: '[role="dialog"] button:enabled', name: 'Update' });
  }

  // Waits until it says something of the update that pattern finds, and gives all that it says
  // then, as a screen reader reads it, where a comma that's there for one alone has a space
  // before it.
  async says(pattern: RegExp) {
    const status = { selector: '[role="dialog"] [role="status"]', pattern: pattern };
    await this.app.find(status, { limit: UpdateDialog.LONGEST_MS });
    const [text] = await this.app.texts(status);
    return text;
  }
}
