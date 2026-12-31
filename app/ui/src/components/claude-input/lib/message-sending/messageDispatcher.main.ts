// Runs in the main process (see the top of main.ts): dispatches each message you send in a chat
// from the app's event bus (see AppEventBus) to the claude the chat works with (see TabClaude):
// one on the local machine, or one on a host. Both run on a host server, which the message goes
// to next, onto an event bus of the server's own (see "The app's event bus" in CLAUDE.md, in
// src/lib/). It subscribes once MessageSending imports it.
import { AppEventBus } from '../../../../lib/appEventBus.main.ts';
import { MessageSentEvent } from './bus-events/messageSentEvent.main.ts';
import { MessageSteeredEvent } from './bus-events/messageSteeredEvent.main.ts';
import { ChatRuns } from '../chat-runs/chatRuns.main.ts';
import type { SentMessage } from '../sent-message/sentMessage.main.ts';
import { TabClaudeManager } from '../tab-claude-manager/tabClaudeManager.main.ts';

export class MessageDispatcher {
  static {
    AppEventBus.bus.subscribe(MessageSentEvent, ({ message }) => MessageDispatcher.start(message));
    AppEventBus.bus.subscribe(MessageSteeredEvent, (message) => MessageDispatcher.steer(message));
  }

  // Has the chat's claude answer a message, in the run it starts. Its tab may have been deleted
  // meanwhile (see SessionStore.onChatDeleted), and then claude isn't asked at all; nor when
  // you've stopped the run already, which ends there.
  private static start(message: SentMessage) {
    const run = ChatRuns.get(message.runId);
    if (!run) return;
    if (run.isStopping()) run.end({ stopped: true });
    else TabClaudeManager.ask(run, message);
  }

  // Hands a message steered into a run to the claude that works on it, and says whether it
  // joined the run, which may have ended meanwhile.
  private static steer({ runId, messageId, content, joined }: MessageSteeredEvent) {
    joined.resolve(ChatRuns.get(runId)?.steer(messageId, content) ?? false);
  }
}
