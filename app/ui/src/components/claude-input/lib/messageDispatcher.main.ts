// Runs in the main process (see the top of main.ts): dispatches each message you send in a chat
// from the app's event bus (see AppEventBus) to the claude the chat works with (see TabClaude):
// one on the local machine, or one on a host. Both run on a host server, which the message goes
// to next, onto an event bus of the server's own (see "The app's event bus" in CLAUDE.md, in
// src/lib/). It subscribes once ClaudeInput.main.ts imports it.
import { AppEventBus } from '../../../lib/appEventBus.main.ts';
import { MessageSentEvent } from './bus-events/messageSentEvent.main.ts';
import { MessageSteeredEvent } from './bus-events/messageSteeredEvent.main.ts';
import { ChatRuns } from './chatRuns.main.ts';
import { ClaudeRuns } from './claudeRuns.main.ts';
import type { SentMessage } from './interfaces/SentMessage.main.ts';
import { TabClaude } from './tab-claude/tabClaude.main.ts';

export class MessageDispatcher {
  static {
    AppEventBus.bus.subscribe(MessageSentEvent, ({ message }) => MessageDispatcher.start(message));
    AppEventBus.bus.subscribe(MessageSteeredEvent, (message) => MessageDispatcher.steer(message));
  }

  // Has the chat's claude answer a message, in the run it starts.
  //
  // The chat's claude takes the message when it works in the session the chat goes on in
  // (sessionId, the session of the chat's last answer) and the chat's folder (cwd).
  // Otherwise another starts for it, and the one before it ends: for the chat's first
  // message, for a fork's first, which starts the fork's own session (forkFrom; see
  // ClaudeSession.args in claudeSession.main.ts), and once the chat's claude has been
  // closed or has failed.
  private static start({ page, runId, tabId, content, permissionMode, pick, sessionId, forkFrom, cwd, host }: SentMessage) {
    // Its tab may have been deleted meanwhile (see SessionStore.onChatDeleted), and then
    // claude isn't asked at all; nor when you've stopped the run already, which ends there.
    const run = ChatRuns.get(runId);
    if (!run) return;
    if (run.stopping) {
      ClaudeRuns.deliver(page, runId, run, { stopped: true }, true);
      return;
    }
    let claude = TabClaude.of(tabId);
    if (claude && !claude.takes(sessionId, cwd, host)) {
      claude.end();
      claude = undefined;
    }
    claude ??= TabClaude.start(tabId, page, cwd, host, permissionMode, pick, sessionId, forkFrom, ChatRuns.keep);
    claude.ask(page, runId, run, content, permissionMode, pick);
  }

  // Hands a message steered into a run to the claude that works on it, and says whether it
  // joined the run, which may have ended meanwhile.
  private static steer({ runId, messageId, content, joined }: MessageSteeredEvent) {
    const steer = ChatRuns.get(runId)?.steer;
    steer?.(messageId, content);
    joined.resolve(Boolean(steer));
  }
}
