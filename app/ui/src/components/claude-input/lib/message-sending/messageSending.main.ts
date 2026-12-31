// Runs in the main process (see the top of main.ts): sending Claude the messages of a chat,
// one that starts a run, and one steered into the run under way. It checks each and copies its
// files, and then publishes it on the app's event bus (see AppEventBus), for MessageDispatcher
// to hand to the claude the chat works with (see "The app's event bus" in CLAUDE.md, in
// src/lib/).
import { AppEventBus } from '../../../../lib/appEventBus.main.ts';
import type { AskRequest, SendResult, SteerRequest } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { Attachments } from '../attachments/attachments.main.ts';
import { MessageSentEvent } from './bus-events/messageSentEvent.main.ts';
import { MessageSteeredEvent } from './bus-events/messageSteeredEvent.main.ts';
import { ChatRuns } from '../chat-runs/chatRuns.main.ts';
import type { ClaudeRun } from '../chat-runs/claudeRun.main.ts';
import type { ChatPage } from '../chat-page/chatPage.main.ts';
import { PageInput } from '../pageInput.main.ts';
import { SentMessage } from '../sent-message/sentMessage.main.ts';
import { TabClaudeManager } from '../tab-claude-manager/tabClaudeManager.main.ts';
import { AskRequestCheck } from './askRequestCheck.main.ts';

// Hands each message published here to the claude of its chat.
import './messageDispatcher.main.ts';

export class MessageSending {
  // What the page is told of a message that came too late to steer.
  private static readonly TOO_LATE: SendResult = { error: "Claude finished before the message could join its turn, so it's sent next instead." };

  // Has the claude of the chat in page answer a message (request; see AskRequest), in a run with
  // the page's ID for it (see ChatRuns), which is there from the start, for you to stop, and
  // returns {} with the message on its way, or { error } when the page asked for it in a way
  // that can't be one (see AskRequestCheck). What comes of it goes to the page, as TabClaude
  // says.
  static ask(page: ChatPage, request: AskRequest): SendResult {
    const problem = AskRequestCheck.problemWith(request);
    if (problem) return { error: problem };
    void MessageSending.send(ChatRuns.start(page, request.runId), request);
    return {};
  }

  // Sends the message that request asks for, in the run it starts (run), which ends with what
  // went wrong when it can't go, such as a file attached to it that has gone.
  private static async send(run: ClaudeRun, request: AskRequest) {
    const host = request.hostId == null ? undefined : HostClients.of(request.hostId);
    let message: SentMessage;
    try {
      message = await SentMessage.from(request, host);
    } catch (error) {
      // What it rejects with is always an Error.
      run.end({ error: (error as Error).message });
      return;
    }
    AppEventBus.bus.publish(new MessageSentEvent(message));
  }

  // Steers a message, with any files attached to it, into a run while claude works on it (see
  // SteerRequest), and resolves with {} once it's on its way, or { error } when it couldn't go:
  // the run has ended, or a file couldn't be attached.
  static async steer({ runId, messageId, prompt, files = [] }: SteerRequest): Promise<SendResult> {
    const run = ChatRuns.get(runId);
    if (!run?.canSteer()) return MessageSending.TOO_LATE;
    if (!PageInput.isId(messageId)) return { error: "The app couldn't tell which message to steer." };
    if (!Attachments.filesAreValid(files)) return { error: "The app couldn't tell which files were attached." };
    let content: MessageContent;
    try {
      content = await Attachments.contentOf(prompt, files, TabClaudeManager.of(run.page.tabId)?.onHost() ?? false);
    } catch (error) {
      // What contentOf rejects with is always an Error.
      return { error: (error as Error).message };
    }
    const steered = new MessageSteeredEvent(runId, messageId, content);
    AppEventBus.bus.publish(steered);
    return (await steered.joined.promise) ? {} : MessageSending.TOO_LATE;
  }
}
