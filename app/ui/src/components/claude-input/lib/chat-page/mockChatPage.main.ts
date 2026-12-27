// For the tests: the page that a chat is in, which only keeps what it's told of the chat's
// runs (events), in order.
import type { RunEvent } from '../../../../lib/bridge.ts';
import { ChatPage } from './chatPage.main.ts';

export class MockChatPage extends ChatPage {
  readonly events: RunEvent[] = [];

  tell(event: RunEvent) {
    this.events.push(event);
  }

  tellSlashCommands() {}

  tellSettings() {}
}
