import type { App } from '../../lib/app/app.ts';
import type { Target } from '../../lib/app/interfaces/Target.ts';
import { SignInPanel } from './signInPanel.ts';

// The chat of the session that's open in the app, whose claude works on a host, as you see
// and use it.
export class Chat {
  // How long the chat may take to show something, in ms: the app looks for a host that it has
  // lost its connection to at least once a minute, and a host takes a while to boot.
  private static readonly LONGEST_MS = 180_000;
  // The banner that says that the host is offline.
  private static readonly OFFLINE = { selector: '[role="status"] p', pattern: /is offline/ };
  // What asks you to allow what Claude is about to do.
  private static readonly PERMISSION_PROMPT = { selector: '[aria-label="Permission prompt"]' };
  // The effort picker under the text box.
  private static readonly EFFORT_PICKER = { selector: 'button', pattern: /^Effort: / };
  // The button that stops Claude, which the text box has for as long as Claude works.
  private static readonly STOP_BUTTON = { selector: 'button', name: 'Stop turn' };

  readonly signInPanel: SignInPanel;
  private readonly app: App;
  // The name that the session's row in the sidebar has: what you sent last, but for slash commands.
  private sessionName = '';

  constructor(app: App) {
    this.app = app;
    this.signInPanel = new SignInPanel(app);
  }

  // Sends message to Claude.
  async send(message: string) {
    if (!message.startsWith('/')) this.sessionName = message;
    await this.app.send(message);
  }

  // Waits until Claude has said text.
  async replied(text: string) {
    await this.app.find({ name: text.trim() }, { limit: Chat.LONGEST_MS });
  }

  // Waits until the turn has ended, which it does a moment after Claude's reply shows. An app
  // that closes before then leaves claude at work on the host, and goes on with it as it opens
  // again.
  async turnEnded() {
    await this.app.waitUntilGone(Chat.STOP_BUTTON, { limit: Chat.LONGEST_MS });
  }

  // Waits until the chat says that its host is offline, and gives what it says, where the
  // gap before the dot is only drawn, so there's no space there.
  offline() {
    return this.says(Chat.OFFLINE);
  }

  // Waits until the chat, which said that its host is offline, no longer does. Until then, the
  // text box keeps what you send.
  async online() {
    await this.app.waitUntilGone(Chat.OFFLINE, { limit: Chat.LONGEST_MS });
  }

  // Waits until the chat says that Claude couldn't answer, and gives what it says of it.
  problem() {
    return this.says({ selector: '[role="alert"]', pattern: /^Claude ran into a problem/ });
  }

  // Waits until the chat asks for something to be done on the host, in a card in place of
  // Claude's answer, and gives the card's title.
  card() {
    return this.says({ selector: 'section h3' });
  }

  // Has the chat's card install Claude Code on the host.
  async installClaudeCode() {
    await this.app.click({ selector: 'section button:enabled', name: 'Install Claude Code' });
  }

  // Waits until Claude asks to change a file, and gives what the chat then shows you: the
  // question, and the lines that the change deletes and those that it adds.
  async askedToChange() {
    const within = Chat.PERMISSION_PROMPT;
    const question = await this.says({ selector: 'p', pattern: /^Do you want to/, within });
    return { question, deletes: await this.app.texts({ selector: 'del', within }), adds: await this.app.texts({ selector: 'ins', within }) };
  }

  // Allows what Claude asks for, this once.
  async allowOnce() {
    await this.app.click({ selector: 'button', name: 'Allow once', within: Chat.PERMISSION_PROMPT });
  }

  // Waits until the pickers under the text box show that Claude works with model at the effort
  // level effort, each by its name there, such as Opus 5.5 and High.
  async worksWith(model: string, effort: string) {
    for (const name of [`Model: ${model}`, `Effort: ${effort}`]) await this.app.find({ selector: 'button', name }, { limit: Chat.LONGEST_MS });
  }

  // Picks the effort level called name in the menu of its picker.
  async pickEffort(name: string) {
    await this.app.click(Chat.EFFORT_PICKER);
    await this.app.click({ selector: '[role="menuitemradio"]', pattern: new RegExp(`^${name}`) });
  }

  // Goes back to it from another page, by the session's row in the sidebar.
  async open() {
    await this.app.click({ selector: '[data-tab-select]', name: this.sessionName });
    await this.app.find({ name: 'Prompt' });
  }

  // Waits until target shows, and gives its text, as one line.
  private async says(target: Target) {
    await this.app.find(target, { limit: Chat.LONGEST_MS });
    const [text] = await this.app.texts(target);
    return text;
  }
}
