// Runs in the main process (see the top of main.ts): the page that a chat is in, as the bridge
// reaches it.
import type { WebContents } from 'electron';
import type { RunEvent, SettingsInUse, SlashCommand } from '../../../../lib/bridge.ts';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { ChatPage } from './chatPage.main.ts';

export class RealChatPage extends ChatPage {
  private readonly contents: WebContents;

  // The page in contents, for the chat of the tab with the ID tabId.
  constructor(contents: WebContents, tabId: number) {
    super(tabId);
    this.contents = contents;
  }

  tell(event: RunEvent) {
    Bridge.send(this.contents, 'claude:run-event', this.tabId, event);
  }

  tellSlashCommands(commands: SlashCommand[]) {
    Bridge.send(this.contents, 'claude:slash-commands', this.tabId, commands);
  }

  tellSettings(inUse?: SettingsInUse) {
    Bridge.send(this.contents, 'claude:settings', this.tabId, inUse);
  }
}
