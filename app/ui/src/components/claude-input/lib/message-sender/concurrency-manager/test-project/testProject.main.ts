// For the tests of which sessions are active (see ConcurrencyManager): a project with sessions, on
// an event bus of its own, with what you send them and what their claudes do, and the page they're
// in, which saves the sessions as they change, and is told which of them wait their turn.
import type { TestContext } from 'node:test';
import { setImmediate as nextIteration } from 'node:timers/promises';
import { EventBus } from '../../../../../../../../host/src/event-bus/eventBus.ts';
import type { Project, SavedTabs } from '../../../../../../lib/bridge.ts';
import type { SessionWait } from '../../../../../../lib/interfaces/SessionWait.ts';
import { MockChatPage } from '../../../chat-page/mockChatPage.main.ts';
import { ChatRuns } from '../../../chat-runs/chatRuns.main.ts';
import type { ClaudeRun } from '../../../chat-runs/claude-run/claudeRun.main.ts';
import { AnswerGivenEvent } from '../../bus-events/answerGivenEvent.main.ts';
import { MessageSentEvent } from '../../bus-events/messageSentEvent.main.ts';
import { PermissionAnsweredEvent } from '../../bus-events/permissionAnsweredEvent.main.ts';
import type { SessionInputEvent } from '../../bus-events/sessionInputEvent.main.ts';
import { SessionReaders } from '../../session-readers/sessionReaders.main.ts';
import { SessionStatePublisher } from '../../sessionStatePublisher.main.ts';
import { ConcurrencyManager } from '../concurrencyManager.main.ts';
import type { TestProjectOptions } from './TestProjectOptions.main.ts';

export class TestProject {
  // The one whose test is under way, which alone hears of the runs, as the tests' sessions have
  // the same IDs.
  private static underWay?: TestProject;

  static {
    ChatRuns.onChange((tabId) => TestProject.underWay?.runsChanged(tabId));
  }

  // What the page has been told each time of the sessions that wait their turn, and the IDs of the
  // tabs whose claudes have been handed something you sent, in the order they were.
  readonly told: SessionWait[][] = [];
  readonly handed: number[] = [];
  private readonly bus = new EventBus();
  private readonly states = new SessionStatePublisher(this.bus);
  private readonly readers = new SessionReaders(this.bus, (event) => this.hand(event));
  private readonly manager: ConcurrencyManager;
  private readonly project: Project;
  // The IDs of the sessions' tabs, in the sidebar's order, and what the page has of them: those at
  // work, and those that wait their turn.
  private readonly tabIds: number[];
  private readonly atWork = new Set<number>();
  private waits: SessionWait[];
  // Whether the app has a connection to the project's host.
  private connected = true;
  // The run of each session, by the ID of its tab, and when you last sent one a message.
  private readonly runs = new Map<number, ClaudeRun>();
  private lastSentAt = 1000;

  // A project whose sessions are those of the tabs with the IDs 1 to sessions, none of which runs,
  // for the test t.
  constructor(t: TestContext, { limit, sessions = 3, hostId, waits = [] }: TestProjectOptions = {}) {
    this.tabIds = Array.from({ length: sessions }, (_, index) => index + 1);
    this.project = { id: 1, name: 'Garden', path: '/workspace/garden', open: true, hostId, maxConcurrentSessions: limit };
    this.waits = waits;
    this.manager = new ConcurrencyManager({
      bus: this.bus,
      readers: this.readers,
      states: this.states,
      isConnected: () => this.connected,
      tellPage: (now) => this.tellPage(now),
    });
    TestProject.underWay = this;
    t.after(() => {
      TestProject.underWay = undefined;
      for (const tabId of this.tabIds) ChatRuns.forgetTab(tabId);
    });
    this.manager.pageOpened(this.saved());
    this.save();
  }

  // Which sessions are active, and which wait their turn, as the page has it, the next first, by
  // the IDs of their tabs.
  now() {
    return { active: this.tabIds.filter((tabId) => this.readers.of(tabId).isActive()), line: this.waits.map(({ tabId }) => tabId) };
  }

  // You send the session of the tab with the ID tabId a message, or its chat sends it again as the
  // app opens, one you sent at sentAt.
  async send(tabId: number, sentAt = this.laterTime()) {
    const request = { runId: `run-${sentAt}`, tabId, prompt: 'Water the beds', permissionMode: 'auto', pick: {}, files: [], formerFolders: [], sentAt };
    this.bus.publish(new MessageSentEvent(new MockChatPage(tabId), request));
    await this.settled();
  }

  // Claude's answer comes in the session of the tab with the ID tabId, which is still at work, as
  // the page goes straight on to the next message you've queued, or on work in the background.
  async endRun(tabId: number) {
    this.runs.get(tabId)?.end({ reply: 'The beds are watered.' });
    await this.settled();
  }

  // Claude is done in the session of the tab with the ID tabId.
  async finish(tabId: number) {
    this.runs.get(tabId)?.end({ reply: 'The beds are watered.' });
    this.atWork.delete(tabId);
    this.save();
    await this.settled();
  }

  // Claude starts a turn by itself in the session of the tab with the ID tabId.
  async startByItself(tabId: number) {
    this.begin(tabId, 'by-itself');
    await this.settled();
  }

  // Claude waits on you in the session of the tab with the ID tabId, for requests with the IDs
  // requestIds, or for nothing any more.
  async askFor(tabId: number, ...requestIds: string[]) {
    this.runs.get(tabId)?.showPermissions(requestIds.map((id) => ({ id, tool: 'Bash', question: 'Do you want to run this command?' })));
    await this.settled();
  }

  // You answer Claude's request with the ID requestId in the session of the tab with the ID tabId,
  // with decision. Resolves with what's on the bus of it.
  async answer(tabId: number, requestId: string, decision = 'allow') {
    const run = this.runs.get(tabId);
    if (!run) throw new Error(`Claude has asked nothing in session ${tabId}.`);
    const answer = new PermissionAnsweredEvent(run, requestId, decision);
    this.bus.publish(answer);
    await this.settled();
    return answer;
  }

  // You change the project's limit to limit, or to none.
  async changeLimit(limit?: number) {
    this.project.maxConcurrentSessions = limit;
    this.save();
    await this.settled();
  }

  // The app connects to the project's host, or no longer has a connection to it.
  async setConnected(connected: boolean) {
    this.connected = connected;
    this.manager.assign();
    await this.settled();
  }

  // You run the session of the tab with the ID tabId now, though it waits its turn.
  async startNow(tabId: number) {
    this.manager.startNow(tabId);
    await this.settled();
  }

  // You take back the message that the session of the tab with the ID tabId waits with. Resolves
  // with whether there was one.
  async takeBack(tabId: number) {
    const taken = this.manager.takeBack(tabId);
    await this.settled();
    return taken;
  }

  // You delete the session of the tab with the ID tabId.
  async delete(tabId: number) {
    ChatRuns.forgetTab(tabId);
    this.manager.forget(tabId);
    this.tabIds.splice(this.tabIds.indexOf(tabId), 1);
    this.atWork.delete(tabId);
    this.waits = this.waits.filter((wait) => wait.tabId !== tabId);
    this.save();
    await this.settled();
  }

  // Hands a session's claude what its reader has read (event), as MessageDispatcher does.
  private hand(event: SessionInputEvent) {
    this.handed.push(event.tabId);
    if (event instanceof MessageSentEvent) this.begin(event.tabId, event.request.runId);
    else if (event instanceof AnswerGivenEvent) event.give();
  }

  // Claude begins on a run, with the ID runId, in the session of the tab with the ID tabId. It
  // takes any answer of yours, and waits on you no more once it has one to all it asked.
  private begin(tabId: number, runId: string) {
    const run = ChatRuns.start(new MockChatPage(tabId), runId);
    const take = (requestId: string) => {
      run.showPermissions(run.asked().filter((id) => id !== requestId).map((id) => ({ id, tool: 'Bash', question: 'Do you want to run this command?' })));
      return true;
    };
    run.workedOnBy({ steer: () => {}, interrupt: () => {}, answerPermission: take, answerQuestions: take });
    this.runs.set(tabId, run);
    this.atWork.add(tabId);
    setImmediate(() => this.save());
  }

  // What goes on in the runs of the tab with the ID tabId has changed, which MessageSender has the
  // manager hear of so.
  private runsChanged(tabId: number) {
    this.states.update(tabId);
    setImmediate(() => this.manager.assign());
  }

  private tellPage(waits: SessionWait[]) {
    this.told.push(waits);
    this.waits = waits;
    setImmediate(() => this.save());
  }

  // The page saves its sessions as they are now, with which of them are at work.
  private save() {
    this.states.updateAtWork([...this.atWork].filter((tabId) => !this.waits.some((wait) => wait.tabId === tabId)));
    this.manager.pageSaved(this.saved());
  }

  private saved(): SavedTabs {
    const tabs = this.tabIds.map((id) => {
      const wait = this.waits.find(({ tabId }) => tabId === id);
      return { id, title: `Session ${id}`, projectId: 1, ...(wait ? { waiting: { since: wait.since, answered: wait.answered } } : {}) };
    });
    return { tabs, selectedId: 1, nextId: 10, projects: [{ ...this.project }], nextProjectId: 2 };
  }

  // A time after that of every message sent so far.
  private laterTime() {
    this.lastSentAt += 1;
    return this.lastSentAt;
  }

  // Resolves once everything has heard of what has happened, and of what came of that: each hears
  // in the event loop's next iteration.
  private async settled() {
    for (const _ of Array(6)) await nextIteration();
  }
}
