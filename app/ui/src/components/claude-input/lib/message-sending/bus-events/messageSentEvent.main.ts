// Runs in the main process (see the top of main.ts): you've sent a message that starts a run in
// a chat (see MessageSending, which publishes this on the app's event bus). The session's reader
// reads it once the session is active, and MessageDispatcher has the chat's claude answer it.
import type { AskRequest } from '../../../../../lib/bridge.ts';
import type { HostClient } from '../../../../../lib/host-clients/host-client/hostClient.main.ts';
import type { ChatPage } from '../../chat-page/chatPage.main.ts';
import { SessionInputEvent } from './sessionInputEvent.main.ts';

export class MessageSentEvent extends SessionInputEvent {
  // The page the chat is in, which is told what comes of the message.
  readonly page: ChatPage;
  // The message as the page sent it, and the app's client of the host the session is on, or
  // undefined for one on the local machine.
  readonly request: AskRequest;
  readonly host?: HostClient;

  constructor(page: ChatPage, request: AskRequest, host?: HostClient) {
    super(page.tabId);
    this.page = page;
    this.request = request;
    this.host = host;
  }

  since() {
    return this.request.sentAt;
  }

  isAnswer() {
    return false;
  }

  // The message, with the name of its host in place of the host's ID, and without the page and
  // the app's client of the host, which aren't data.
  override metadata() {
    const { tabId, hostId, ...message } = this.request;
    return { tabId, message: { ...message, host: this.host?.host.name } };
  }
}
