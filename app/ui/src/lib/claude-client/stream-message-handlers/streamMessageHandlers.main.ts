// Takes in what claude prints, for ClaudeClient: each kind of message with a handler of its own,
// in a folder with its input, which tells the client's listener what it says, or answers claude.
// A message of any other kind says nothing that a listener hears of but through messageRead.
import type { ControlAnswers } from '../controlAnswers.main.ts';
import type { ControlRequests } from '../controlRequests.main.ts';
import type { ClaudeListener } from '../interfaces/ClaudeListener.main.ts';
import type { StreamMessage } from '../interfaces/StreamMessage.main.ts';
import { ApiRetryMessageHandler } from './api-retry/apiRetryMessageHandler.main.ts';
import { AssistantMessageHandler } from './assistant/assistantMessageHandler.main.ts';
import { BackgroundTasksMessageHandler } from './background-tasks/backgroundTasksMessageHandler.main.ts';
import { ControlCancelMessageHandler } from './control-cancel/controlCancelMessageHandler.main.ts';
import { ControlRequestMessageHandler } from './control-request/controlRequestMessageHandler.main.ts';
import { ControlResponseMessageHandler } from './control-response/controlResponseMessageHandler.main.ts';
import { MessageEchoMessageHandler } from './message-echo/messageEchoMessageHandler.main.ts';
import { PermissionModeMessageHandler } from './permission-mode/permissionModeMessageHandler.main.ts';
import { RateLimitMessageHandler } from './rate-limit/rateLimitMessageHandler.main.ts';
import { CommandsChangedMessageHandler } from './commands-changed/commandsChangedMessageHandler.main.ts';
import { SessionTitleMessageHandler } from './session-title/sessionTitleMessageHandler.main.ts';
import { TurnEndMessageHandler } from './turn-end/turnEndMessageHandler.main.ts';
import { TurnStartMessageHandler } from './turn-start/turnStartMessageHandler.main.ts';
import type { StreamMessageHandler } from './streamMessageHandler.main.ts';
import { StreamMessageInput } from './streamMessageInput.main.ts';

export class StreamMessageHandlers {
  private readonly handlers: StreamMessageHandler[];

  // The handlers that tell listener, with the app's requests (requests), which claude's answers
  // go to, and its answers to claude's (answers).
  constructor(listener: Partial<ClaudeListener>, requests: ControlRequests, answers: ControlAnswers) {
    this.handlers = [
      new TurnStartMessageHandler(listener),
      new PermissionModeMessageHandler(listener),
      new BackgroundTasksMessageHandler(listener),
      new SessionTitleMessageHandler(listener),
      new CommandsChangedMessageHandler(listener),
      new RateLimitMessageHandler(listener),
      new ControlResponseMessageHandler(listener, requests),
      new ControlRequestMessageHandler(listener, answers),
      new ControlCancelMessageHandler(listener),
      new MessageEchoMessageHandler(listener),
      new AssistantMessageHandler(listener),
      new ApiRetryMessageHandler(listener),
      new TurnEndMessageHandler(listener),
    ];
  }

  // Takes in a message as claude prints it.
  handle(message: StreamMessage) {
    const given = new StreamMessageInput(message);
    for (const handler of this.handlers) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
  }

  // Takes in again a message that the app had read before it last quit.
  handleEarlier(message: StreamMessage) {
    const given = new StreamMessageInput(message);
    for (const handler of this.handlers) {
      if (handler.isMatch(given)) return handler.handleEarlier(given);
    }
  }
}
