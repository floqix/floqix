// Runs in the main process (see the top of main.ts): sending Claude what you send in a chat: a
// message that starts a run, one steered into the run under way, and your answer to what Claude
// asked there. Each is published on the app's event bus (see AppEventBus), which has it from then
// on (see "The app's event bus" in CLAUDE.md, in src/lib/):
//
// - A message that starts a run, and an answer, stay on the bus until the session's reader reads
//   them (see SessionReader), as it may only do while the session is active. ConcurrencyManager
//   sets which sessions are, as a project can have a limit on its concurrent sessions, and
//   tells the page which wait their turn.
// - A message steered in only passes through, as the session runs already.
//
// MessageDispatcher then hands each to the claude the chat works with.
import { AppEventBus } from '../../../../lib/appEventBus.main.ts';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import type { AskRequest, PermissionAnswer, QuestionsReply, SendResult, SteerRequest } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { SessionStore } from '../../../../services/session-store/sessionStore.main.ts';
import { Attachments } from '../attachments/attachments.main.ts';
import type { ChatPage } from '../chat-page/chatPage.main.ts';
import { ChatRuns } from '../chat-runs/chatRuns.main.ts';
import type { ClaudeRun } from '../chat-runs/claudeRun.main.ts';
import { PageInput } from '../pageInput.main.ts';
import { TabClaudeManager } from '../tab-claude-manager/tabClaudeManager.main.ts';
import { AskRequestCheck } from './askRequestCheck.main.ts';
import { AnswerGivenEvent } from './bus-events/answerGivenEvent.main.ts';
import { MessageSentEvent } from './bus-events/messageSentEvent.main.ts';
import { MessageSteeredEvent } from './bus-events/messageSteeredEvent.main.ts';
import { PermissionAnsweredEvent } from './bus-events/permissionAnsweredEvent.main.ts';
import { QuestionsAnsweredEvent } from './bus-events/questionsAnsweredEvent.main.ts';
import { ConcurrencyManager } from './concurrency-manager/concurrencyManager.main.ts';
import { MessageDispatcher } from './messageDispatcher.main.ts';
import { SessionReaders } from './session-readers/sessionReaders.main.ts';
import { SessionStatePublisher } from './sessionStatePublisher.main.ts';

export class MessageSending {
  // What the page is told of a message that came too late to steer, of a stop that came too
  // late, of an answer that did, and of a message it wanted back once Claude had begun on it.
  private static readonly TOO_LATE: SendResult = { error: "Claude finished before the message could join its turn, so it's sent next instead." };
  private static readonly HAD_FINISHED: SendResult = { error: 'Claude had already finished.' };
  private static readonly NO_LONGER_WAITS: SendResult = { error: 'Claude no longer waits on this.' };
  private static readonly HAS_BEGUN: SendResult = { error: 'Claude has already started on the message.' };

  private static readonly states = new SessionStatePublisher(AppEventBus.bus);
  private static readonly readers = new SessionReaders(AppEventBus.bus, MessageDispatcher.dispatch);
  private static readonly concurrency = new ConcurrencyManager({
    bus: AppEventBus.bus,
    readers: MessageSending.readers,
    states: MessageSending.states,
    isConnected: (hostId) => HostClients.of(hostId)?.status() === 'connected',
    tellPage: (waits) => Bridge.sendToAll('sessions:waits', waits),
  });

  static {
    const { states, concurrency } = MessageSending;
    ChatRuns.onChange((tabId) => {
      states.update(tabId);
      // A message you sent as Claude started a turn by itself goes once that turn ends, which
      // changes no state, as the page has the session at work on the message already. Not until
      // what changed the run is done, as that can be the manager.
      setImmediate(() => concurrency.assign());
    });
    SessionStore.onLoad((saved) => concurrency.pageOpened(saved));
    SessionStore.onPageTabs((tabs, atWork) => {
      states.updateAtWork(atWork);
      concurrency.pageSaved(tabs);
    });
    HostClients.onClient((client) => client.onStatus(() => concurrency.assign()));
  }

  // Sends Claude a message from the chat in page (request; see AskRequest), and returns {} with
  // the message on the bus, or { error } when the page asked for it in a way that can't be one
  // (see AskRequestCheck). What comes of it goes to the page: its run, once the session's reader
  // has read it, or that the session waits its turn.
  //
  // The page sends a message again, in the same run, once what it goes with has changed, such as
  // the folder the session works in, or its chat has started over. It then takes its own place on
  // the bus, or nothing more comes of it, when Claude has begun on it meanwhile.
  static ask(page: ChatPage, request: AskRequest): SendResult {
    if (ChatRuns.get(request.runId)?.page.tabId === page.tabId) return {};
    const problem = AskRequestCheck.problemWith(request);
    if (problem) return { error: problem };
    const earlier = MessageSending.onBus(request.runId);
    if (earlier) AppEventBus.bus.acknowledge(earlier);
    const host = request.hostId == null ? undefined : HostClients.of(request.hostId);
    AppEventBus.bus.publish(new MessageSentEvent(page, request, host));
    return {};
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

  // Stops what the run with the ID runId is answering (see interrupt in TabClaude), and returns {}
  // once claude has been asked, or { error } when the run has ended. A message still on the bus is
  // taken off it, and one that claude doesn't have yet never goes to it: the run ends there.
  static stop(runId: string): SendResult {
    const unread = MessageSending.onBus(runId);
    if (unread) {
      AppEventBus.bus.acknowledge(unread);
      ChatRuns.start(unread.page, runId).end({ stopped: true });
      return {};
    }
    return ChatRuns.get(runId)?.stop() ? {} : MessageSending.HAD_FINISHED;
  }

  // Gives claude your answer to what it asks to do (see PermissionAnswer), and resolves with {} once
  // claude has it, which is once it's the session's turn to run, or { error } when claude no longer
  // waits on it: it has dropped it, as when you stopped Claude, or the run has ended. The page may
  // give the same answer again, as its chat starts over, which leaves the one on the bus there.
  static answerPermission({ runId, requestId, decision }: PermissionAnswer): Promise<SendResult> {
    return MessageSending.answer(runId, requestId, (run) => new PermissionAnsweredEvent(run, requestId, decision));
  }

  // Gives claude your answer (reply) to the questions it asks in its request with the ID
  // requestId, in the run with the ID runId, as answerPermission does.
  static answerQuestions(runId: string, requestId: string, reply: QuestionsReply): Promise<SendResult> {
    return MessageSending.answer(runId, requestId, (run) => new QuestionsAnsweredEvent(run, requestId, reply));
  }

  // Runs the session of the tab with the ID tabId now, while it waits its turn (see
  // ConcurrencyManager.startNow).
  static startNow(tabId: number) {
    MessageSending.concurrency.startNow(tabId);
  }

  // Takes back the message that the session of the tab with the ID tabId waits its turn with, and
  // returns {}, or { error } when it's too late, as Claude works on it.
  static takeBack(tabId: number): SendResult {
    const taken = MessageSending.concurrency.takeBack(tabId);
    return taken || !ChatRuns.atWork(tabId) ? {} : MessageSending.HAS_BEGUN;
  }

  // Whether the chat of the tab with the ID tabId has a message on the bus that its session hasn't
  // read.
  static hasUnread(tabId: number) {
    return MessageSending.unreadTabs().includes(tabId);
  }

  // The IDs of the tabs whose chats have one there.
  static unreadTabs() {
    return AppEventBus.bus.read(MessageSentEvent).map((message) => message.tabId);
  }

  // Forgets the session of the tab with the ID tabId, with what's on the bus for it, as the tab is
  // deleted.
  static forget(tabId: number) {
    MessageSending.concurrency.forget(tabId);
  }

  // The message that starts the run with the ID runId, while it's on the bus.
  private static onBus(runId: string) {
    return AppEventBus.bus.read(MessageSentEvent).find((message) => message.request.runId === runId);
  }

  // Publishes your answer to what claude asked in the run with the ID runId under the ID
  // requestId, which eventIn makes, as answerPermission says.
  private static async answer(runId: string, requestId: string, eventIn: (run: ClaudeRun) => AnswerGivenEvent): Promise<SendResult> {
    const run = ChatRuns.get(runId);
    if (run?.hasAnswerTo(requestId)) return {};
    if (!run?.asked().includes(requestId)) return MessageSending.NO_LONGER_WAITS;
    const onBus = AppEventBus.bus.read(AnswerGivenEvent).find((each) => each.run === run && each.requestId === requestId);
    const answer = onBus ?? eventIn(run);
    if (!onBus) AppEventBus.bus.publish(answer);
    return (await answer.given.promise) ? {} : MessageSending.NO_LONGER_WAITS;
  }
}
