// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the runs of the chats' claudes (see ClaudeRun), which the main process keeps until
// the page has saved what came of them.
//
// A run is kept here as well as told to the page, so that a chat that starts over while it
// works, as when the page reloads or a change to the chat's code is hot-reloaded under npm run
// dev, takes it up where it is (see replay), and no answer is lost on the way. So a chat going
// away doesn't stop its run: only its tab being deleted does.
import type { Chat, ChatMessage } from '../../../../lib/bridge.ts';
import type { ConversationNow } from '../../../../lib/interfaces/ConversationNow.main.ts';
import type { ChatPage } from '../chat-page/chatPage.main.ts';
import { Conversation } from '../conversation.ts';
import type { KeptRun } from '../interfaces/KeptRun.main.ts';
import { ClaudeRun } from './claude-run/claudeRun.main.ts';

export class ChatRuns {
  // The runs whose answers the page hasn't all saved yet, by their IDs.
  private static readonly runs = new Map<string, ClaudeRun>();
  // What to call as what goes on in a chat's runs changes (see onChange).
  private static readonly listeners: ((tabId: number) => void)[] = [];

  // Calls listener with the ID of a chat's tab each time claude has started on a run there, or
  // ended one, and each time what it waits on you for there changes (see atWork and asking).
  static onChange(listener: (tabId: number) => void) {
    ChatRuns.listeners.push(listener);
  }

  // Starts a run for the chat in page, which claude has still to start on, with the ID runId,
  // which the page gave it as it asked, or the app gave a turn claude started by itself (see
  // adopt in TabClaude).
  static start(page: ChatPage, runId: string) {
    return ChatRuns.keep(new ClaudeRun(page, runId));
  }

  // Takes up the run that claude worked on for the chat in page when the app last quit, as it
  // was kept (kept).
  static takeUp(page: ChatPage, kept: KeptRun) {
    return ChatRuns.keep(new ClaudeRun(page, kept.id, kept));
  }

  // The run with the ID runId, while it's kept.
  static get(runId: string) {
    return ChatRuns.runs.get(runId);
  }

  // Whether claude still works on a run of the tab with the ID tabId.
  static atWork(tabId: number) {
    return ChatRuns.of(tabId).some((run) => run.atWork());
  }

  // Whether claude waits on you, in a run of the tab with the ID tabId, to allow or deny
  // something, or to answer its questions.
  static asking(tabId: number) {
    return ChatRuns.of(tabId).some((run) => run.asks());
  }

  // What has been said in the conversation of the tab with the ID tabId, whose messages the
  // page last saved (saved): those, with the answers that have come since, and the steps of
  // what claude still works on.
  static conversationNow(tabId: number, saved: ChatMessage[]): ConversationNow {
    const runs = ChatRuns.of(tabId);
    const messages = Conversation.withAnswers(saved, runs.flatMap((run) => run.unsavedAnswers()));
    const atWork = runs.filter((run) => run.atWork());
    return atWork.length > 0 ? { messages, steps: atWork.flatMap((run) => run.steps()) } : { messages };
  }

  // The ID of the tab of each run kept, once for each run.
  static tabIds() {
    return [...ChatRuns.runs.values()].map((run) => run.page.tabId);
  }

  // An answer is the page's for good once its tab's conversation (chat, of the tab with the
  // ID tabId) is saved with it, under its ID (answerId): the run forgets it then, and the
  // answers before it, which the page had first, including any it left out of the
  // conversation. A finished run is forgotten once its last answer is saved.
  static forgetSaved(tabId: number, chat?: Chat) {
    const saved = new Set((chat?.messages ?? []).flatMap((message) => message?.answerId ?? []));
    for (const run of ChatRuns.of(tabId)) {
      if (run.forgetSaved(saved)) ChatRuns.runs.delete(run.id);
    }
  }

  // Forgets every run of the tab with the ID tabId, as when the tab is deleted or its
  // conversation is rolled back.
  static forgetTab(tabId: number) {
    for (const run of ChatRuns.of(tabId)) ChatRuns.runs.delete(run.id);
    ChatRuns.changed(tabId);
  }

  // Tells page each run of its chat as it is now, with its answers that the chat's
  // conversation hasn't been saved with.
  static replay(page: ChatPage) {
    for (const run of ChatRuns.of(page.tabId)) run.replay(page);
  }

  // The runs of the tab with the ID tabId, the first first.
  private static of(tabId: number) {
    return [...ChatRuns.runs.values()].filter((run) => run.page.tabId === tabId);
  }

  private static keep(run: ClaudeRun) {
    const { tabId } = run.page;
    ChatRuns.runs.set(run.id, run);
    run.onChange(() => ChatRuns.changed(tabId));
    ChatRuns.changed(tabId);
    return run;
  }

  private static changed(tabId: number) {
    for (const listener of ChatRuns.listeners) listener(tabId);
  }
}
