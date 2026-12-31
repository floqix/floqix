// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// sets which sessions are active, as the user asked that a project can have a limit on its
// concurrent sessions. What you send a session waits on the app's event bus until the session is
// active, and then its reader reads it (see SessionReader), so Claude goes on with it.
//
// - A session is active while it runs, and only then counts. One that's done, ran into a problem,
//   or waits on you to allow something or to answer its questions, is no longer active, which
//   makes room for the next in line. One whose command or subagent works on in the background
//   still runs, unless Claude ran into a problem there (see SessionStatePublisher).
// - A session goes on when you send it a message or answer it, unless that would take its project
//   past the limit: then it waits its turn in line (see WaitingLine), and the page is told.
// - A session that runs goes straight on from one queued message to the next. It waits its turn
//   between two only while its project is past the limit, as when you've lowered it, which stops
//   no session that runs.
// - An answer that Claude doesn't go on with needs no turn, so it goes at once: one that denies
//   what Claude asked, which stops it, or one of several that Claude waits on.
// - While the app can't reach the host that a project with a limit is on, its line stands still.
//
// It hears of each change of a session's state, and of each thing you send one, from the bus. Of the
// sessions and their projects it hears from the page, each time it saves them, and MessageSending
// has it decide anew as anything else it goes by changes, such as whether the app can reach a host.
// Each time, it decides from how things are now, so it doesn't matter in which order it hears, or
// whether it has decided the same before.
//
// The bus is gone once the app closes, but what waited on it is saved with each conversation, and
// each chat sends it again as the app opens. A session that waited then (returning) keeps its
// place in the line until its chat has.
import type { EventBus } from '../../../../../../../host/src/event-bus/eventBus.ts';
import type { Project, SavedTabs } from '../../../../../lib/bridge.ts';
import type { SavedTab } from '../../../../../lib/interfaces/SavedTab.ts';
import type { SessionWait } from '../../../../../lib/interfaces/SessionWait.ts';
import type { WaitInLine } from '../../../../../lib/interfaces/WaitInLine.ts';
import { WaitingLine } from '../../../../../lib/waitingLine.ts';
import { ChatRuns } from '../../chat-runs/chatRuns.main.ts';
import { AnswerGivenEvent } from '../bus-events/answerGivenEvent.main.ts';
import { SessionEvent } from '../bus-events/sessionEvent.main.ts';
import { SessionInputEvent } from '../bus-events/sessionInputEvent.main.ts';
import { SessionStateChangedEvent } from '../bus-events/sessionStateChangedEvent.main.ts';
import type { SessionReader } from '../session-readers/session-reader/sessionReader.main.ts';
import type { SessionReaders } from '../session-readers/sessionReaders.main.ts';
import type { SessionStatePublisher } from '../sessionStatePublisher.main.ts';
import type { ConcurrencyManagerSetup } from './ConcurrencyManagerSetup.main.ts';

export class ConcurrencyManager {
  private readonly bus: EventBus;
  private readonly readers: SessionReaders;
  private readonly states: SessionStatePublisher;
  private readonly isConnected: (hostId: number) => boolean;
  private readonly tellPage: (waits: SessionWait[]) => void;
  // The sessions, each a tab, in the sidebar's order, and the projects they're in, as the page
  // last saved them.
  private tabs: SavedTab[] = [];
  private projects: Project[] = [];
  // The sessions that waited with a message as the page opened, whose chats haven't sent it yet,
  // by the IDs of their tabs.
  private readonly returning = new Map<number, WaitInLine>();
  // Which sessions wait their turn as the page has it (see keyOf): as it was last told, or as it
  // has saved them since.
  private pageHas = '';

  constructor({ bus, readers, states, isConnected, tellPage }: ConcurrencyManagerSetup) {
    this.bus = bus;
    this.readers = readers;
    this.states = states;
    this.isConnected = isConnected;
    this.tellPage = tellPage;
    bus.subscribe(SessionEvent, () => this.assign());
  }

  // The page opens with the sessions in saved, if any are.
  pageOpened(saved?: SavedTabs) {
    this.returning.clear();
    for (const { id, waiting } of saved?.tabs ?? []) {
      if (waiting && !waiting.answered) this.returning.set(id, waiting);
    }
  }

  // The page has saved its sessions, as they are now.
  pageSaved({ tabs, projects }: SavedTabs) {
    this.tabs = tabs;
    this.projects = projects;
    for (const tab of tabs) {
      if (!tab.waiting || this.projectOf(tab)?.maxConcurrentSessions === undefined) this.returning.delete(tab.id);
    }
    this.pageHas = ConcurrencyManager.keyOf(tabs.flatMap(({ id, waiting }) => (waiting ? [{ tabId: id, ...waiting }] : [])));
    this.assign();
  }

  // Sets which sessions are active, has each whose turn has come read what you've sent it, and
  // tells the page which wait theirs.
  assign() {
    for (const answer of this.bus.read(AnswerGivenEvent)) {
      if (!answer.isAwaited()) this.drop(answer);
    }
    for (const tabId of this.returning.keys()) {
      if (ChatRuns.atWork(tabId) || this.readers.of(tabId).unread().length > 0) this.returning.delete(tabId);
    }
    const waits = this.projects.flatMap((project) => {
      const tabs = this.tabs.filter((tab) => tab.projectId === project.id);
      return this.assignIn(tabs.map((tab) => tab.id), project);
    });
    this.assignIn(this.inNoProject());
    this.tell(waits);
  }

  // Runs the session of the tab with the ID tabId now, as you ask while it waits its turn, though
  // that takes its project past the limit.
  startNow(tabId: number) {
    this.takeTurn(this.readers.of(tabId));
    this.assign();
  }

  // Takes back your message that the session of the tab with the ID tabId waits its turn with, and
  // says whether there was one, as there isn't once Claude has begun on it.
  takeBack(tabId: number) {
    const taken = this.readers.of(tabId).takeBack();
    const returned = this.returning.delete(tabId);
    this.assign();
    return taken || returned;
  }

  // Forgets the session of the tab with the ID tabId, with what you've sent it, as the tab is
  // deleted.
  forget(tabId: number) {
    this.readers.of(tabId).takeBack();
    for (const answer of this.bus.read(AnswerGivenEvent)) {
      if (answer.tabId === tabId) this.drop(answer);
    }
    this.tabs = this.tabs.filter((tab) => tab.id !== tabId);
    this.returning.delete(tabId);
    this.readers.forget(tabId);
    this.states.forget(tabId);
  }

  // Does what assign says for the sessions of the tabs with the IDs tabIds, those of project, or
  // those in none, when it's left out. Gives those that wait their turn after that, in line.
  private assignIn(tabIds: number[], project?: Project) {
    const sessions = tabIds.map((tabId) => this.readers.of(tabId));
    const limit = project?.maxConcurrentSessions;
    const isReachable = this.isReachable(project);
    const hasRoom = () => limit === undefined || (isReachable && sessions.filter((session) => this.runs(session)).length < limit);
    // One that has run until now goes straight on to what you've sent it since.
    for (const session of sessions) {
      if (session.isActive() && session.unread().length > 0 && hasRoom()) this.takeTurn(session);
    }
    // Once one can't go yet, nor can those behind it, but for those that need no turn.
    let standsStill = false;
    for (const { tabId } of this.lineOf(sessions)) {
      const session = this.readers.of(tabId);
      const needsTurn = this.needsTurn(session);
      standsStill ||= needsTurn && (this.returning.has(tabId) || !hasRoom());
      if (!needsTurn || !standsStill) this.takeTurn(session);
    }
    for (const session of sessions) session.setActive(this.runs(session));
    return this.lineOf(sessions);
  }

  // Has session read what you've sent it, as it's active from now on, for as long as it runs.
  private takeTurn(session: SessionReader) {
    session.setActive(true);
    session.read();
  }

  // Takes answer off the bus, as claude no longer waits on it.
  private drop(answer: AnswerGivenEvent) {
    answer.drop();
    this.bus.acknowledge(answer);
  }

  // Whether session runs, with nothing of yours still to read.
  private runs(session: SessionReader) {
    return this.states.of(session.tabId) === SessionStateChangedEvent.RUNNING && session.unread().length === 0;
  }

  // Whether session runs once it has read what's unread, so that it has to wait its turn to.
  private needsTurn(session: SessionReader) {
    const answers = session.unread().filter((event) => event instanceof AnswerGivenEvent);
    const answered = answers.map((answer) => answer.requestId);
    return answers.every((answer) => answer.letsClaudeGoOn() && answer.run.asked().every((id) => answered.includes(id)));
  }

  // The line of those of sessions that wait their turn now.
  private lineOf(sessions: SessionReader[]) {
    const waits = sessions.flatMap(({ tabId }): SessionWait[] => {
      const [first] = this.readers.of(tabId).unread();
      const wait = first ? { since: first.since(), answered: first.isAnswer() } : this.returning.get(tabId);
      return wait ? [{ tabId, ...wait }] : [];
    });
    return WaitingLine.inOrder(waits);
  }

  // The IDs of the tabs in no project, whose sessions have no limit, with those of any that have
  // something to read but that the page couldn't save.
  private inNoProject() {
    const inProjects = new Set(this.tabs.filter((tab) => this.projectOf(tab)).map((tab) => tab.id));
    const all = [...this.tabs.map((tab) => tab.id), ...this.bus.read(SessionInputEvent).map((event) => event.tabId)];
    return [...new Set(all)].filter((tabId) => !inProjects.has(tabId));
  }

  private projectOf(tab: SavedTab) {
    return this.projects.find((project) => project.id === tab.projectId);
  }

  // Whether the app can reach the machine that project's sessions run on.
  private isReachable(project?: Project) {
    return project?.hostId === undefined || this.isConnected(project.hostId);
  }

  // Tells the page which sessions wait their turn (waits), unless it has them so already.
  private tell(waits: SessionWait[]) {
    const key = ConcurrencyManager.keyOf(waits);
    if (key === this.pageHas) return;
    this.pageHas = key;
    this.tellPage(waits);
  }

  // A string that tells waits from any others, whichever order they're in.
  private static keyOf(waits: SessionWait[]) {
    return waits
      .map(({ tabId, since, answered }) => `${tabId} ${since} ${answered}`)
      .sort()
      .join();
  }
}
