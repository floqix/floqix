// Runs in the main process (see the top of main.ts): dispatches what you send in a chat from the
// app's event bus (see AppEventBus) to the claude the chat works with (see TabClaude): one on the
// local machine, or one on a host. Both run on a host server, which a message goes to next, onto
// an event bus of the server's own (see "The app's event bus" in CLAUDE.md, in src/lib/).
//
// A message that starts a run, and your answer to what Claude asked, come from the session's
// reader, once the session is active (see SessionReader). A message steered into the run under way
// comes straight from the bus, as the session runs already. It subscribes to those once
// MessageSender imports it.
import { AppEventBus } from '../../../../lib/appEventBus.main.ts';
import { ChatRuns } from '../chat-runs/chatRuns.main.ts';
import { SentMessage } from '../sent-message/sentMessage.main.ts';
import { TabClaudeManager } from '../tab-claude-manager/tabClaudeManager.main.ts';
import { AnswerGivenEvent } from './bus-events/answerGivenEvent.main.ts';
import { MessageSentEvent } from './bus-events/messageSentEvent.main.ts';
import { MessageSteeredEvent } from './bus-events/messageSteeredEvent.main.ts';
import type { SessionInputEvent } from './bus-events/sessionInputEvent.main.ts';

export class MessageDispatcher {
  static {
    AppEventBus.bus.subscribe(MessageSteeredEvent, (message) => MessageDispatcher.steer(message));
  }

  // Dispatches what a session's reader has read (event).
  static dispatch(event: SessionInputEvent) {
    if (event instanceof MessageSentEvent) void MessageDispatcher.start(event);
    else if (event instanceof AnswerGivenEvent) event.give();
  }

  // Has the chat's claude answer a message, in a run with the page's ID for it (see ChatRuns),
  // which is there from now on, for you to stop, and which the page is told of. The run ends with
  // what went wrong when the message can't go. Meanwhile, the app finds out what you've changed of
  // what you've added to Claude, for claude to have it with this message. The tab may be deleted while
  // the message's files are copied (see SessionStore.onChatDeleted), and then claude isn't asked at
  // all; nor when you've stopped the run already, which ends there.
  private static async start({ page, request, host }: MessageSentEvent) {
    const run = ChatRuns.start(page, request.runId);
    run.show();
    let message: SentMessage;
    try {
      [message] = await Promise.all([SentMessage.from(request, host), TabClaudeManager.refreshCustomizations(page.tabId)]);
    } catch (error) {
      // What it rejects with is always an Error.
      run.end({ error: (error as Error).message });
      return;
    }
    if (ChatRuns.get(run.id) !== run) return;
    if (run.isStopping()) run.end({ stopped: true });
    else TabClaudeManager.ask(run, message);
  }

  // Hands a message steered into a run to the claude that works on it, and says whether it
  // joined the run, which may have ended meanwhile.
  private static steer({ runId, messageId, content, joined }: MessageSteeredEvent) {
    joined.resolve(ChatRuns.get(runId)?.steer(messageId, content) ?? false);
  }
}
