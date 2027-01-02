// Runs in the main process (see the top of main.ts): the page that the chat of a tab is in
// (see ClaudeInput.tsx), which is told what the chat's claude does. The real one is
// RealChatPage, which ChatPageProvider gives, and the tests have a mock, MockChatPage.
import type { RunEvent, SettingsInUse, SlashCommand } from '../../../../lib/bridge.ts';

export abstract class ChatPage {
  // The ID of the tab.
  readonly tabId: number;

  constructor(tabId: number) {
    this.tabId = tabId;
  }

  // Tells the chat something about its runs (see RunEvent in src/lib/bridge.ts). Everything
  // about runs goes the one way, so the page has it in the order it happened.
  abstract tell(event: RunEvent): void;

  // Tells the text box's menu every slash command that the chat's claude has now (commands).
  abstract tellSlashCommands(commands: SlashCommand[]): void;

  // Tells the chat's text box the model and effort level that the chat's claude works with,
  // and the pick it works with (inUse), which the pickers under it show, or, when it's left
  // out, that the chat's claude has ended.
  abstract tellSettings(inUse?: SettingsInUse): void;
}
