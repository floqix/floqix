// Runs in the main process (see the top of main.ts): the runs of the chats' claudes that
// the main process keeps (see Run), until the page has saved what came of them.
import type { WebContents } from 'electron';
import type { Chat, ChatMessage } from '../../../lib/bridge.ts';
import type { ConversationNow } from '../../../lib/interfaces/ConversationNow.main.ts';
import { ClaudeRuns } from './claudeRuns.main.ts';
import { Conversation } from './conversation.ts';
import type { Run } from './interfaces/Run.main.ts';

export class ChatRuns {
  // The claude runs whose answers the page hasn't all saved yet (see Run), by the ID the
  // page gave each as it asked, or the app gave a turn claude started by itself (see adopt
  // in TabClaude).
  //
  // A run is kept here as well as told to the page, so that a chat that starts over while
  // it works, as when the page reloads or a change to the chat's code is hot-reloaded
  // under npm run dev, takes it up where it is (see replay), and no answer is lost on the
  // way. So a chat going away doesn't stop its run: only its tab being deleted does.
  private static readonly runs = new Map<string, Run>();

  // Keeps a run (run) by its ID runId.
  static readonly keep = (runId: string, run: Run) => {
    ChatRuns.runs.set(runId, run);
  };

  // The run with the ID runId, while it's kept.
  static get(runId: string) {
    return ChatRuns.runs.get(runId);
  }

  // Whether claude still works on a run of the tab with the ID tabId.
  static atWork(tabId: number) {
    return [...ChatRuns.runs.values()].some((run) => run.tabId === tabId && !run.finished);
  }

  // Whether claude waits on you, in a run of the tab with the ID tabId, to allow or deny
  // something, or to answer its questions.
  static asking(tabId: number) {
    return [...ChatRuns.runs.values()].some((run) => run.tabId === tabId && !run.finished && run.permissions.length > 0);
  }

  // What has been said in the conversation of the tab with the ID tabId, whose messages the
  // page last saved (saved): those, with the answers that have come since, and the steps of
  // what claude still works on.
  static conversationNow(tabId: number, saved: ChatMessage[]): ConversationNow {
    const runs = [...ChatRuns.runs.values()].filter((run) => run.tabId === tabId);
    const messages = Conversation.withAnswers(saved, runs.flatMap((run) => run.answers));
    const atWork = runs.filter((run) => !run.finished);
    return atWork.length > 0 ? { messages, steps: atWork.flatMap((run) => run.steps) } : { messages };
  }

  // The ID of the tab of each run kept, once for each run.
  static tabIds() {
    return [...ChatRuns.runs.values()].map((run) => run.tabId);
  }

  // An answer is the page's for good once its tab's conversation (chat, of the tab with the
  // ID tabId) is saved with it, under its ID (answerId): the run forgets it then, and the
  // answers before it, which the page had first, including any it left out of the
  // conversation. A finished run is forgotten once its last answer is saved.
  static forgetSaved(tabId: number, chat: Chat | null) {
    const saved = new Set((chat?.messages ?? []).map((message) => message?.answerId).filter(Boolean));
    for (const [runId, run] of ChatRuns.runs) {
      if (run.tabId !== tabId) continue;
      const last = run.answers.findLastIndex((answer) => saved.has(answer.id));
      if (last >= 0) run.answers.splice(0, last + 1);
      if (run.finished && run.answers.length === 0) ChatRuns.runs.delete(runId);
    }
  }

  // Forgets every run of the tab with the ID tabId, as when the tab is deleted or its
  // conversation is rolled back.
  static forgetTab(tabId: number) {
    for (const [runId, run] of ChatRuns.runs) {
      if (run.tabId === tabId) ChatRuns.runs.delete(runId);
    }
  }

  // Tells the page (sender) each run of the tab with the ID tabId as it is now, with its
  // answers that the tab's conversation hasn't been saved with (see 'claude:replay-runs' in
  // ClaudeInput.main.ts).
  static replay(sender: WebContents, tabId: number) {
    for (const [runId, run] of ChatRuns.runs) {
      if (run.tabId !== tabId) continue;
      const { finished, stopping, turnStartedAt, steps, permissions, answers } = run;
      ClaudeRuns.tell(sender, tabId, { type: 'run', runId, finished, stopping, turnStartedAt, steps, permissions, answers });
    }
  }
}
