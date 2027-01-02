import type { App } from '../../../lib/app/app.ts';
import type { Target } from '../../../lib/app/interfaces/Target.ts';
import type { Browser } from '../browser.ts';
import { HostDialog } from './hostDialog.ts';
import { SignInPanel } from '../signInPanel.ts';
import { TextField } from '../textField.ts';

// The dialog that sets a host up, as you use it: New project's, as you add a container or an
// SSH host in it and then a project there, or Reconnect's, for a host that the app has
// already. Both have the same numbered steps (see HostSetupSteps in the app), which a test
// tells apart by their numbers.
export class HostSetupDialog extends HostDialog {
  // The steps, by their numbers.
  static readonly ENTER_ADDRESS = 1;
  static readonly CONNECT = 2;
  static readonly INSTALL = 3;
  static readonly SIGN_IN = 4;

  // What picks the kind of host to add, by what the kind is called.
  private static readonly TILES = new Map([
    ['SSH host', { selector: 'button', pattern: /^SSH host A Linux host/ }],
    ['container', { selector: 'button', pattern: /^Container The app's container/ }],
  ]);
  private static readonly ADDRESS = { selector: 'input', name: 'Hostname or IP address' };
  private static readonly PORT = { selector: 'input[inputmode="numeric"]' };
  // For a container, what opens its Advanced settings, and the field there for the folder to mount.
  private static readonly ADVANCED = { selector: '[role="dialog"] li button', pattern: /^Advanced/ };
  private static readonly FOLDER_TO_MOUNT = { selector: 'input', name: 'Absolute path on the host' };

  // How long a step may take, in ms: one that waits for something says what may be in the way
  // only after two minutes.
  private static readonly LONGEST_MS = 180_000;

  readonly signInPanel: SignInPanel;

  private constructor(app: App) {
    super(app);
    this.signInPanel = new SignInPanel(app);
  }

  // Opens New project's in app, on adding a host of the kind given.
  static async add(app: App, kind: string) {
    const tile = HostSetupDialog.TILES.get(kind);
    if (!tile) throw new Error(`The app has no kind of host called ${kind}.`);
    await app.click({ name: 'New project' });
    await app.click({ selector: 'button', pattern: /^Add a container or host/ });
    await app.click(tile);
    await app.find(HostSetupDialog.ADDRESS);
    return new HostSetupDialog(app);
  }

  // Opens Reconnect's, on the Hosts page of app, for the host called name there, once it's
  // offline.
  static async reconnect(app: App, name: string) {
    await app.click({ selector: 'nav button', pattern: /^Hosts/ });
    await app.click({ selector: 'td button', name: `Reconnect ${name}` });
    await app.find(HostSetupDialog.ADDRESS);
    return new HostSetupDialog(app);
  }

  // Enters address as the host's.
  async enterAddress(address: string) {
    await new TextField(this.app, HostSetupDialog.ADDRESS).fill(address);
  }

  // Enters port in place of the one that's there.
  async enterPort(port: number) {
    await new TextField(this.app, HostSetupDialog.PORT).fill(String(port));
  }

  // Enters folder, one of the host's, as the one to mount in its container, under Advanced.
  async enterFolderToMount(folder: string) {
    await this.app.click(HostSetupDialog.ADVANCED);
    await new TextField(this.app, HostSetupDialog.FOLDER_TO_MOUNT).fill(folder);
  }

  // Waits until the dialog says something that pattern finds in place of the command, as when
  // something keeps the app from having one to give, and gives what it says.
  async saysWithoutCommand(pattern: RegExp) {
    const { text } = await this.app.find({ selector: 'p', pattern: pattern, within: HostSetupDialog.step(HostSetupDialog.CONNECT) });
    return text;
  }

  // Waits until the step whose number is step says something that pattern finds, and gives all
  // that it says then, as a screen reader reads it: what it's at, what to do about it, and
  // what to check.
  async says(step: number, pattern: RegExp) {
    const within = HostSetupDialog.step(step);
    const status = { selector: '[role="status"]', pattern: pattern, within };
    await this.app.find(status, { limit: HostSetupDialog.LONGEST_MS });
    const parts = [...(await this.app.texts(status)), ...(await this.app.texts({ selector: 'ul li', within }))];
    return parts.join(' ');
  }

  // Says that the container on the local machine may be recreated, to have the folder mounted,
  // once the dialog asks.
  async recreateContainer() {
    await this.app.click({ selector: 'button', name: 'Recreate the container' });
  }

  // Waits until the step whose number is step is done.
  async done(step: number) {
    await this.app.find(HostSetupDialog.step(step, 'Done, step'), { limit: HostSetupDialog.LONGEST_MS });
  }

  // Signs Claude in on Claude's page in browser, and gives what the page that it ends on says,
  // once Claude is signed in.
  async signIn(browser: Browser) {
    await this.signInPanel.signIn(browser);
    await this.done(HostSetupDialog.SIGN_IN);
    return browser.text();
  }

  // Goes on from New project's to a project on the host, and creates it, called name, in
  // folder there, or without one, in the folder the field starts with, as in a container. It ends in
  // the chat of the session that the project comes with, which its page opens.
  async createProject(name: string, folder?: string) {
    await this.app.click({ selector: '[role="dialog"] button:enabled', pattern: /^New project on / });
    await new TextField(this.app, { selector: 'input', name: 'My project' }).fill(name);
    if (folder !== undefined) await new TextField(this.app, { selector: 'input', name: '/home/you/code/my-project' }).fill(folder);
    await this.app.click({ selector: 'button', name: 'Create project' });
    await this.app.waitUntilGone({ selector: '[role="dialog"]' });
    await this.app.click({ selector: 'main button', name: 'New session' });
    await this.app.waitForFocus({ name: 'Prompt' });
  }

  // What points at the step whose number is step, once its heading starts with state.
  private static step(step: number, state = '(Done, step|Step)'): Target {
    return { selector: 'li', pattern: new RegExp(`${state} ${step}: `) };
  }
}
