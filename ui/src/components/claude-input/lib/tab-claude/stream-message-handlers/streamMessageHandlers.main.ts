// Takes in what claude prints, for TabClaude, which listens: each kind of message with a
// handler of its own, in a folder with its input. A message of any other kind says nothing
// that TabClaude needs, but for what ClaudeSteps, ForkPoints and BackgroundTaskTracker read
// of it themselves.
import type { StreamMessage } from '../../interfaces/StreamMessage.main.ts';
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
import type { StreamMessageListener } from './StreamMessageListener.main.ts';

export class StreamMessageHandlers {
  private readonly handlers: StreamMessageHandler[];

  constructor(listener: StreamMessageListener) {
    this.handlers = [
      new TurnStartMessageHandler(listener),
      new PermissionModeMessageHandler(listener),
      new BackgroundTasksMessageHandler(listener),
      new SessionTitleMessageHandler(listener),
      new CommandsChangedMessageHandler(listener),
      new RateLimitMessageHandler(listener),
      new ControlResponseMessageHandler(listener),
      new ControlRequestMessageHandler(listener),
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
