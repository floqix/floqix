// The sessions, each a tab, with the projects and hosts they're in, and what the panel
// beside the sidebar shows: the chat of the tab you're in (openTabId), or a page (page).
// The app's main page hands them to the sidebar, which lists them and changes them, and
// to the panel, whose chats report on them. Every tab has its own chat, with its own
// conversation and Claude session. + opens a new tab with a new chat and selects it;
// clicking a tab brings its chat back as it was. The other tabs' chats are hidden, not
// closed, so a reply that arrives for one of them is there when you go back to it, and
// the sidebar shows what Claude is doing in each meanwhile. Fork, under one of
// Claude's replies, opens a fork of the conversation in a new tab right under its own,
// in a git worktree of its own when its folder is in a git repository (see forkTab).
//
// A tab is in a project (projectId) or in none. A project is a folder with a name:
// { id, name, path, open, hostId }, open being whether the sidebar shows its tabs, and
// hostId the host its folder is on, when it isn't on the local machine. A host is a
// machine that sessions can run on (see Host): { id, name, address }. A new project
// starts with one new tab in it, which is selected, with the cursor in its text box (see
// NewProjectDialog). A tab in a project works in the project's folder: its chat starts
// claude there, as if claude were started from that folder. A tab in none works where the
// app was started. A fork with a worktree works in the worktree's copy of the folder it
// was forked from (folder), whichever it's in. Deleting a project deletes its tabs, and its
// forks' worktrees, but not its folder. Removing a host deletes its projects from the app
// alone, and changes nothing on the host.
//
// A tab takes its name from the latest message you send in it, until you rename it,
// in the sidebar or with /rename in its chat; after that it keeps the name you gave it.
// Deleting a tab closes its chat for good, which stops Claude if it's working there (see
// SessionStore.deleteChat, and SessionStore.onChatDeleted in ClaudeInput.main.ts), and
// removes a fork's worktree, with any changes in it. Dragging a tab in the sidebar moves
// it to another place in the list, and the order is kept with the tabs.
// A tab is unread (unseen) from when Claude is done in it, its answer having come while
// you were out of its chat, in another tab's or on a page, until you open it. The tab
// whose chat you're in (openTabId) is never left unread, as the user asked: an answer
// that comes in it leaves it read, and coming into it marks it read, however you came:
// from the sidebar, with a click or a right-click on its row, from its task's row on the
// Tasks page, from a notification, or as the app opens on it or deleting the tab you were
// in takes you there. Once read, its status indicator can make it unread again, even while
// you're in it, and then a click on its row marks it read. An answer with a queued message
// to go next leaves the tab as it was, as Claude goes on working (see ClaudeInput). While
// Claude waits on you in a tab to allow or deny something (asking), its row stands out as
// an unread tab's does, until you answer (see SidebarTab), as the user asked.
//
// When Claude is done in a tab and waits for you, or waits on you to allow something,
// while you're away from the app, a notification from the system says so (see
// notifications), and clicking it opens the tab, as a click on its row does.
//
// A project can have a limit on its concurrent sessions, as the user asked (see Project),
// which you set in its settings (saveProjectSettings). So before a chat sends a message, or
// your answer to what Claude asked, it asks whether its session may run (runOrWait). While
// the project runs as many sessions as it may, the session waits its turn in line instead
// (waiting; see ConcurrencyLimit), and its chat sends what waits once it may
// (positionInLineOf).
//
// The Skills and Performance rows at the sidebar's foot open the Skills page and the
// Performance page in the panel, in the chat's place (page), with no tab selected in the
// sidebar, until you open a tab, start one or fork one, or a notification opens one. The
// chats stay open behind them. The Settings row opens the Settings page as it does, on
// its Updates tab, the usage-limit indicator and banner open it on its Usage tab
// (openSettings), and the tab it shows (settingsTab) stays through a reload.
//
// The Tasks row, under Projects, opens the Tasks page in the chat's place as they do
// (page 'tasks'), a row to each task, each written down for Claude, as a ticket is for a
// teammate: { id, name, description, images, projectId, status, priority, createdAt }, projectId
// being the project it's for, or null for none, status where it stands (see Task), none
// for a new one, priority how much it matters, and createdAt when it was created. A click
// on a task's name opens the task's page in the page's place (page 'task', openTaskId),
// whose back button goes back to the Tasks page. Either stays open through a reload. What
// you pick in a task's row, in the bar for the rows selected, or on the task's page changes
// the tasks (changeTasks), with nothing to save, as the user picked in design reviews: a
// field as you pick it, and the name and description once you stop typing for a moment or
// leave the field (see TaskText, in src/components/task-editor/lib/), so a key doesn't draw
// every chat. The bar deletes the rows selected, and a row's menu its own (deleteTasks).
// Dragging a row moves its task to another position (moveTask), and the tasks are kept in
// the order you put them in, a new one after the others. Deleting a project, or the host
// it's on, leaves its tasks in no project.
//
// New task, on the Tasks page, opens a page to write a task on in its place (page
// 'new-task'), which ends in Create task, as the user picked in a design review. What you
// write there is a draft (taskDraft: { name, description, images, projectId }), and no task until
// Create task makes it one and goes back to the Tasks page (createTask), as does Create and
// start, which also has Claude pick it up (createAndStartTask). Leave the page any other
// way, and the draft is there when New task opens it again, even once the app has
// restarted; only the page's Cancel discards it (discardTaskDraft). A name typed into the
// Tasks page's last row creates a task there at once (createTaskNamed), and leaves the draft
// alone.
//
// Setting a task to To do has Claude pick it up, as the user asked: it gets a tab of its
// own, in its project, named after it, whose chat asks Claude to work on it (taskId,
// taskPromptOf), while you stay on the page you're on. The task's row on the Tasks page
// then has a button that opens the tab (selectTab). A task has one tab at a time, so one
// set to To do again goes to the tab it has, once Claude is done there, unless you've put
// it in another project since. As Claude starts on it, the task's row on the Tasks page
// and its tab's in the sidebar light up together (taskStartedAt), so you see which session
// has it. Its status then follows what happens in the tab (see TaskProgress), and Claude
// sets it too.
//
// The tabs, and each one's conversation with its claude session, are saved as they
// change (see SessionStore), so the app opens with them as they were when it last
// closed (saved), each chat picking up its session where it left off, as does the page
// when it reloads while the app runs.
//
// One Sessions keeps them for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it from the sessions saved, once it has read
// them, and provides it (Sessions.Context), and the main page gets it with
// Sessions.useSessions. As it keeps them, rather than the main page, the page starting
// over while the app runs, as when a change to its code is hot-reloaded under npm run
// dev, finds them as they were.
import { createContext, useContext, useSyncExternalStore } from 'react';
import type { ForkResult } from '@/lib/interfaces/ForkResult';
import type { Chat, Host, PermissionRequest, Project, SavedSessions, SavedTab, SavedTask, Tab, Task, TaskDraft, TaskImage } from '@/lib/bridge';
import { HostLine } from '@/lib/hostLine';
import { IdSource } from '@/lib/idSource';
import { RestoredChats } from '@/lib/restoredChats';
import { SessionStore } from '@/lib/sessionStore';
import type { OpenTabs } from '@/lib/interfaces/OpenTabs';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import type { SettingsTab } from '@/components/settings-page/SettingsPage';
import { ConcurrencyLimit } from './concurrencyLimit';
import { Notifications } from './notifications';
import { TaskOrder } from './taskOrder';
import { TaskProgress, type TaskEvent } from './taskProgress';
import { TaskPrompt } from './taskPrompt';
import { TaskStarts } from './taskStarts';
import type { Page } from '../../Sidebar';

// The sessions as they are at one moment: the tabs, the projects, the hosts, the tasks and
// the one you're writing (taskDraft), the ID of the tab selected (selectedId), what the
// panel shows (page), the tab the Settings page shows (settingsTab), and the task whose
// page the panel shows while page is 'task' (openTaskId). Each change makes a new one,
// with a new list for each list that changed, so React tells one from the next.
type SessionsNow = Pick<OpenTabs, 'tabs' | 'selectedId' | 'projects' | 'hosts' | 'tasks' | 'taskDraft'> & {
  page: Page;
  settingsTab: SettingsTab;
  openTaskId: number | null;
};

export class Sessions {
  // The app's first start opens one tab, so there's a chat to type into right away.
  private static readonly FIRST_TAB: SavedTab = { id: 1, title: 'Session 1' };

  // What the panel shows (see Page), kept in the page's sessionStorage, which lasts until
  // the app closes, so a page open in the chat's place stays open when the page reloads.
  private static readonly PAGE_KEY = 'open-page';

  // The tab the Settings page shows, kept there too, so it opens again on the tab it
  // showed last.
  private static readonly SETTINGS_TAB_KEY = 'settings-tab';

  // The ID of the task whose page is open, kept there too while one is, so its page
  // stays open when the page reloads.
  private static readonly TASK_KEY = 'open-task';

  // The longest name a tab takes, in characters, as long as a name you type in the
  // sidebar can be (see RenameField).
  private static readonly MAX_TITLE = 100;

  // The task you're writing before you've written any of it.
  private static readonly EMPTY_DRAFT: TaskDraft = { name: '', description: '', projectId: null };

  // Hands the one Sessions down from renderer.tsx to the main page. It holds null
  // outside it, where there's none.
  static readonly Context = createContext<Sessions | null>(null);

  // Where the sessions are saved as they change.
  private readonly store: SessionStore;
  private now: SessionsNow;
  // Where the IDs of new tabs, projects, hosts and tasks come from. IDs aren't reused, so
  // a new tab never takes the place of one you deleted.
  private readonly tabIdSource: IdSource;
  private readonly projectIdSource: IdSource;
  private readonly hostIdSource: IdSource;
  private readonly taskIdSource: IdSource;
  // What to tell each time the sessions change.
  private readonly listeners = new Set<() => void>();

  // The sessions the app opens with, from those it last closed with (saved), which are
  // saved to store as they change. Opening on a tab's chat marks it read (see above).
  constructor(saved: SavedSessions | undefined, store: SessionStore) {
    this.store = store;
    const keptTaskId = Sessions.openingTaskId();
    const opening = Sessions.openingTabs(saved);
    this.tabIdSource = new IdSource(opening.nextId);
    this.projectIdSource = new IdSource(opening.nextProjectId);
    this.hostIdSource = new IdSource(opening.nextHostId);
    this.taskIdSource = new IdSource(opening.nextTaskId);
    const page = Sessions.openingPage(opening.tasks, keptTaskId);
    this.now = {
      tabs: page === 'chat' ? Sessions.withRead(opening.tabs, opening.selectedId) : opening.tabs,
      selectedId: opening.selectedId,
      projects: opening.projects,
      hosts: opening.hosts,
      tasks: opening.tasks,
      taskDraft: opening.taskDraft,
      page,
      settingsTab: Sessions.openingSettingsTab(),
      openTaskId: page === 'task' ? keptTaskId : null,
    };
    this.save();
    // A notification you click opens its tab, unless the tab has been deleted since. It
    // does so for as long as the page is open, as the page has one Sessions all along.
    Notifications.onOpen((id) => {
      if (this.now.tabs.some((tab) => tab.id === id)) this.selectTab(id);
    });
    // The status Claude sets for the task its session works on (see SetTaskStatusTool in
    // src/lib/app-mcp-server/) is the task's from then on, unless you've just set the task
    // to To do.
    store.onTaskStatus((id, status) => {
      if (this.now.tasks.some((task) => task.id === id && task.status !== 'todo')) this.changeTasks([id], { status });
    });
  }

  // The Sessions that renderer.tsx made, for the main page, which draws again each time
  // the sessions change.
  static useSessions(): Sessions {
    const sessions = useContext(Sessions.Context);
    if (!sessions) throw new Error('useSessions found no Sessions.Context above it (see renderer.tsx).');
    useSyncExternalStore(sessions.subscribe, sessions.getNow);
    return sessions;
  }

  get tabs() {
    return this.now.tabs;
  }

  get projects() {
    return this.now.projects;
  }

  get hosts() {
    return this.now.hosts;
  }

  get tasks() {
    return this.now.tasks;
  }

  // The task you're writing on the page New task opens, which isn't created yet.
  get taskDraft() {
    return this.now.taskDraft;
  }

  // What the panel shows: the chat of the tab selected, or a page in its place.
  get page() {
    return this.now.page;
  }

  // The task whose page the panel shows, by its ID, or null while it shows a chat or
  // another page.
  get openTaskId() {
    return Sessions.openTaskIdOf(this.now);
  }

  // The task whose page the panel shows, or undefined while it shows a chat or another
  // page.
  get openTask() {
    const id = this.openTaskId;
    return this.now.tasks.find((task) => task.id === id);
  }

  // The tab the Settings page shows.
  get settingsTab() {
    return this.now.settingsTab;
  }

  // The tab whose chat you're in: the one selected, while the panel shows its chat rather
  // than a page.
  get openTabId() {
    return Sessions.openTabIdOf(this.now);
  }

  // A new tab, in the project with the ID projectId or in none (null), selected.
  readonly addTab = (projectId: number | null) => {
    const tab = this.newTab(projectId);
    this.change({
      tabs: [...this.now.tabs, tab],
      selectedId: tab.id,
      page: 'chat',
      projects: this.withProjectOpen(projectId),
    });
  };

  // The project a tab is in, or undefined for a tab in none.
  readonly projectOf = (tab: Tab) => {
    return this.now.projects.find((project) => project.id === tab.projectId);
  };

  // The folder a tab's chat works in: a fork's own, or its project's, or undefined for a
  // tab in no project, whose chat works where the app started.
  readonly folderOf = (tab: Tab) => {
    return tab.folder ?? this.projectOf(tab)?.path;
  };

  // The host a tab's chat runs on, as its project is on it, or undefined for the local
  // machine.
  readonly hostOf = (tab: Tab) => {
    const hostId = this.projectOf(tab)?.hostId;
    return hostId === undefined ? undefined : this.now.hosts.find((host) => host.id === hostId);
  };

  // Where a tab's session is in its project's line while it waits its turn to run (see
  // ConcurrencyLimit), or undefined while it doesn't.
  readonly positionInLineOf = (tab: Tab): PositionInLine | undefined => {
    return this.concurrencyLimitOf(tab).positionOf(tab);
  };

  // The tab whose session works on a task, or undefined while none does: Claude hasn't
  // started on the task yet, or you've deleted the session since.
  readonly sessionOf = (task: Task) => {
    return this.now.tabs.find((tab) => tab.taskId === task.id);
  };

  // The message a tab's chat asks Claude to pick up the tab's task with, as soon as Claude
  // isn't at work there, or undefined while there's no task to pick up: the tab works on
  // none, or the one it works on isn't at To do.
  readonly taskPromptOf = (tab: Tab) => {
    const task = this.now.tasks.find((each) => each.id === tab.taskId);
    return task?.status === 'todo' ? TaskPrompt.of(task, tab.lastMessageAt !== undefined) : undefined;
  };

  // The images that go with that message: those of the task the tab works on, if it has any.
  readonly taskImagesOf = (tab: Tab) => {
    return this.now.tasks.find((each) => each.id === tab.taskId)?.images;
  };

  // A fork of the tab with the ID id, as its chat hands it over (chat, see fork in
  // ClaudeInput): a new tab right under it, in its project, named "Fork of" its name and
  // then after the messages you send it, as a new tab is, and selected. As the user asked,
  // this goes the same way wherever the tab's session runs, on the local machine or on a
  // host: when the tab's folder is in a git repository, the fork works in a git worktree of
  // its own, made first, with the files of that folder as they are now (see Worktrees.make
  // in host/src/worktrees/worktrees.ts), so the fork and the tab never change each other's
  // files; and its Claude is told the folders the conversation worked in before
  // (formerFolders). Otherwise the fork works in the tab's folder too. Its chat starts from
  // chat, which is saved for it first. Resolves with what kept the fork from opening
  // ({ error }), such as a host that's offline, or with {}.
  readonly forkTab = async (id: number, chat: Chat): Promise<ForkResult> => {
    const source = this.now.tabs.find((tab) => tab.id === id);
    if (!source) return {};
    const hostId = this.hostOf(source)?.id;
    const made = await window.forks.makeWorktree(this.folderOf(source) ?? null, hostId);
    if (made.error !== undefined) return { error: made.error };
    // The tab may have been deleted meanwhile, with its project or on its own.
    if (!this.now.tabs.some((tab) => tab.id === id)) {
      if (made.folder !== undefined) Sessions.removeWorktree(made.folder, hostId);
      return {};
    }
    const { folder, formerFolders } =
      made.folder === undefined ? source : { folder: made.folder, formerFolders: [...(source.formerFolders ?? []), made.from] };
    const tab: Tab = { ...this.newTab(source.projectId), title: Sessions.titleFrom(`Fork of ${source.title}`), folder, formerFolders };
    this.store.saveChat(tab.id, chat);
    this.change({
      tabs: Sessions.withTabUnder(this.now.tabs, id, tab),
      selectedId: tab.id,
      page: 'chat',
      projects: this.withProjectOpen(source.projectId),
    });
    return {};
  };

  // The tab you open from the sidebar, from its task's row on the Tasks page or from a
  // notification, which marks it read, as you've opened its answer, even when you're in it
  // already. Its project opens if it's folded, to show it in the sidebar.
  readonly selectTab = (id: number) => {
    const projectId = this.now.tabs.find((tab) => tab.id === id)?.projectId ?? null;
    this.change({
      selectedId: id,
      page: 'chat',
      tabs: Sessions.withRead(this.now.tabs, id),
      projects: this.withProjectOpen(projectId),
    });
  };

  // A page that opens in the chat's place: the Skills page, the Performance page, the
  // Settings page, which opens on its Updates tab, or the Tasks page, from the sidebar; the
  // Tasks page again, from a page it opened in its own place; or the page its New task
  // opens, with what you've written there so far.
  readonly openPage = (next: Exclude<Page, 'chat' | 'task'>) => {
    this.change(next === 'settings' ? { page: next, settingsTab: 'updates' } : { page: next });
  };

  // What you write or pick on the page New task opens.
  readonly changeTaskDraft = (changes: Partial<TaskDraft>) => {
    this.change({ taskDraft: { ...this.now.taskDraft, ...changes } });
  };

  // Creates the task you wrote on the page New task opens, which is then empty for the next
  // one, and goes back to the Tasks page.
  readonly createTask = () => {
    const task = this.newTask(this.now.taskDraft);
    this.change({ tasks: [...this.now.tasks, task], taskDraft: Sessions.EMPTY_DRAFT, page: 'tasks' });
  };

  // Creates the task you wrote on the page New task opens, at To do, for Claude to start on
  // it at once, and goes back to the Tasks page.
  readonly createAndStartTask = () => {
    const task: Task = { ...this.newTask(this.now.taskDraft), status: 'todo' };
    this.change({ tasks: [...this.now.tasks, task], tabs: this.withTabsOn([task]), taskDraft: Sessions.EMPTY_DRAFT, page: 'tasks' });
  };

  // Discards what you wrote on the page New task opens, and goes back to the Tasks page.
  readonly discardTaskDraft = () => {
    this.change({ taskDraft: Sessions.EMPTY_DRAFT, page: 'tasks' });
  };

  // Creates a task named name, typed into the Tasks page, which stays open.
  readonly createTaskNamed = (name: string) => {
    this.change({ tasks: [...this.now.tasks, this.newTask({ ...Sessions.EMPTY_DRAFT, name })] });
  };

  // The task you open from the Tasks page, whose page opens in its place.
  readonly selectTask = (id: number) => {
    if (!this.now.tasks.some((task) => task.id === id)) return;
    this.change({ page: 'task', openTaskId: id });
  };

  // What you type or pick for the tasks with the IDs ids, in their rows, in the bar for
  // the rows selected, or on a task's page, which changes each of them alike. Those that
  // Claude starts on then (see TaskStarts) have a tab each, for Claude to pick them up in
  // it.
  readonly changeTasks = (ids: number[], changes: Partial<Omit<Task, 'id'>>) => {
    const before = this.now.tasks;
    const tasks = before.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task));
    this.change({ tasks, tabs: this.withTabsOn(TaskStarts.of(before, tasks)) });
  };

  // The task you dragged, the one with the ID id, to the position of the one with the ID
  // overId (see TaskOrder).
  readonly moveTask = (id: number, overId: number) => {
    this.change({ tasks: TaskOrder.withMoved(this.now.tasks, id, overId) });
  };

  // The task of the tab whose ID is id is picked up, as the tab's chat has just asked Claude
  // to work on it (see taskPromptOf).
  readonly updatePickedUp = (id: number) => {
    this.change({ tasks: this.tasksAfter('picked-up', id) });
  };

  // Whether the session of the tab with the ID id may run now, with a message, or with your
  // answer to what Claude asked (answered), as its chat asks before it sends either:
  // always, unless its project runs as many sessions as it may (see ConcurrencyLimit). Then
  // the session waits its turn in line, from now, or from when it joined it, and its chat
  // asks again once it may run (see positionInLineOf). Once you've answered, the session no
  // longer waits on you, whether it runs or waits, so one that runs counts again at once.
  readonly runOrWait = (id: number, answered: boolean): boolean => {
    const { tabs } = this.now;
    const tab = tabs.find((each) => each.id === id);
    if (!tab) return true;
    const mayRun = this.concurrencyLimitOf(tab).mayRun(tab, answered);
    if (mayRun ? !answered : tab.waiting?.answered === answered) return mayRun;
    const waiting = mayRun ? undefined : { since: tab.waiting?.since ?? Date.now(), answered };
    const changed = answered ? { ...tab, asking: false, waiting } : { ...tab, working: false, waiting };
    this.change({
      tabs: tabs.map((each) => (each === tab ? changed : each)),
      ...(answered ? { tasks: this.tasksAfter('working', id) } : {}),
    });
    return mayRun;
  };

  // The session of the tab with the ID id leaves the line, as its chat has nothing that
  // waits any more, or sends it without waiting.
  readonly leaveLine = (id: number) => {
    const { tabs } = this.now;
    if (!tabs.some((tab) => tab.id === id && tab.waiting)) return;
    this.change({ tabs: tabs.map((tab) => (tab.id === id ? { ...tab, waiting: undefined } : tab)) });
  };

  // You've stopped the session of the tab with the ID id while it waited its turn to pick
  // its task up, which leaves the task without a status, as nothing picks it up now.
  readonly updateStoppedWaiting = (id: number) => {
    this.change({ tasks: this.tasksAfter('stopped-waiting', id) });
  };

  // The tasks with the IDs ids go. Deleting the one whose page is open goes back to the
  // Tasks page.
  readonly deleteTasks = (ids: number[]) => {
    const tasks = this.now.tasks.filter((task) => !ids.includes(task.id));
    const openTaskId = this.openTaskId;
    this.change(openTaskId !== null && ids.includes(openTaskId) ? { tasks, page: 'tasks' } : { tasks });
  };

  // Opens the Settings page on one of its tabs (tab), as the usage-limit indicator opens
  // its Usage tab, or as you pick one of its tabs.
  readonly openSettings = (tab: SettingsTab) => {
    this.change({ page: 'settings', settingsTab: tab });
  };

  // The tabs in the order you dragged them into (ids). A tab that isn't in it, such as
  // one in another list, keeps its place after the others.
  readonly reorderTabs = (ids: number[]) => {
    this.change({ tabs: Sessions.inOrder(this.now.tabs, ids) });
  };

  // Whether you've read the tab's latest answer, as its status indicator marks it unread
  // again.
  readonly setRead = (id: number, read: boolean) => {
    this.change({ tabs: this.now.tabs.map((tab) => (tab.id === id ? { ...tab, unseen: !read } : tab)) });
  };

  // A name you gave the tab, in the sidebar or with /rename, which messages then leave
  // alone.
  readonly renameTab = (id: number, name: string) => {
    const title = Sessions.titleFrom(name);
    if (!title) return;
    this.change({ tabs: this.now.tabs.map((tab) => (tab.id === id ? { ...tab, title, renamed: true } : tab)) });
  };

  // What you say to Claude in a tab, as its chat reports it: a tab you haven't renamed
  // takes each message you send in it as its name. A message of only files leaves the
  // name as it was.
  readonly updateAfterMessage = (id: number, text: string) => {
    const { tabs } = this.now;
    const title = Sessions.titleFrom(text);
    this.change({
      tabs: title ? tabs.map((tab) => (tab.id === id && !tab.renamed ? { ...tab, title } : tab)) : tabs,
      tasks: this.tasksAfter('message', id),
    });
  };

  // The tab goes, with its chat. Deleting the tab you're in takes you to the one below
  // it in its list, or above it when it was last, or else to the first tab there is;
  // deleting the only tab opens a new one in its place, so there's always a chat to type
  // into.
  readonly deleteTab = (id: number) => {
    this.store.deleteChat(id);
    const { tabs, selectedId } = this.now;
    const gone = tabs.find((tab) => tab.id === id);
    if (gone) this.removeWorktreesOf([gone]);
    const tasks = this.tasksAfter('deleted', id);
    const rest = tabs.filter((tab) => tab.id !== id);
    if (rest.length === 0) {
      const tab = this.newTab(gone?.projectId ?? null);
      this.change({ tasks, tabs: [tab], selectedId: tab.id });
      return;
    }
    if (id !== selectedId) {
      this.change({ tasks, tabs: rest });
      return;
    }
    this.change({ tasks, tabs: rest, selectedId: Sessions.tabInPlaceOf(tabs, id, rest).id });
  };

  // A project from the New project dialog ({ name, path, hostId }), on the local machine,
  // or on the host with the ID hostId, open, with one new tab in it, selected, as the
  // user asked, so its chat is there to type into right away.
  readonly addProject = ({ name, path, hostId }: Pick<Project, 'name' | 'path' | 'hostId'>) => {
    const project: Project = { id: this.projectIdSource.newId(), name: Sessions.titleFrom(name), path, open: true };
    if (hostId !== undefined) project.hostId = hostId;
    const tab = this.newTab(project.id);
    this.change({
      projects: [...this.now.projects, project],
      tabs: [...this.now.tabs, tab],
      selectedId: tab.id,
      page: 'chat',
    });
  };

  // A host from New project's Add a container ({ name, address, reach }), or a Linux host
  // from its Add a host ({ name, address, reach, linux }), given back with its ID, for New
  // project to pick it. One the app has already stays the one it was, with its projects, and
  // takes how the app reaches it now: a container, such as the local machine's when Add a
  // container starts it again, or a Linux host, as when Add a host sets it up again.
  readonly addHost = ({ name, address, reach, linux }: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>): Host => {
    const { hosts } = this.now;
    const known = hosts.find((each) => (linux ? Sessions.isLinuxHostAt(each, address, linux.port) : Sessions.isContainerAt(each, reach)));
    const host: Host = {
      id: known?.id ?? this.hostIdSource.newId(),
      name: Sessions.titleFrom(name),
      address: address.trim(),
      ...(reach && { reach }),
      ...(linux && { linux: { user: linux.user, port: linux.port } }),
    };
    this.change({ hosts: known ? hosts.map((each) => (each === known ? host : each)) : [...hosts, host] });
    return host;
  };

  // The project's tabs fold away in the sidebar, or come back.
  readonly toggleProject = (id: number) => {
    this.change({
      projects: this.now.projects.map((project) => (project.id === id ? { ...project, open: !project.open } : project)),
    });
  };

  readonly renameProject = (id: number, name: string) => {
    const title = Sessions.titleFrom(name);
    if (!title) return;
    this.change({
      projects: this.now.projects.map((project) => (project.id === id ? { ...project, name: title } : project)),
    });
  };

  // What you save in the settings of the project with the ID id: its name, and the most of
  // its sessions that may run at the same time (maxConcurrentSessions), or undefined for any
  // number. It applies at once: those in line run while there's room for them, and none that
  // runs is stopped (see ConcurrencyLimit).
  readonly saveProjectSettings = (id: number, { name, maxConcurrentSessions }: Pick<Project, 'name' | 'maxConcurrentSessions'>) => {
    const title = Sessions.titleFrom(name);
    this.change({
      projects: this.now.projects.map((project) =>
        project.id === id ? { ...project, name: title || project.name, maxConcurrentSessions } : project,
      ),
    });
  };

  // The project goes, with its tabs and their chats, and its forks' worktrees; its folder
  // stays.
  readonly deleteProject = (id: number) => {
    // The chats go first, as a claude still at work in a worktree can keep it from going.
    const changes = this.deleteProjects([id]);
    this.removeWorktreesOf(this.now.tabs.filter((tab) => tab.projectId === id));
    this.change(changes);
  };

  // The host goes, with its projects, their tabs and their chats, from the app; nothing on
  // the host changes, so its forks' worktrees stay there.
  readonly removeHost = (id: number) => {
    const ids = this.now.projects.filter((project) => project.hostId === id).map((project) => project.id);
    this.change({ ...this.deleteProjects(ids), hosts: this.now.hosts.filter((host) => host.id !== id) });
  };

  // Whether Claude's latest answer in a tab was an error, as its chat reports it.
  readonly updateFailed = (id: number, failed: boolean) => {
    const { tabs } = this.now;
    if (!tabs.some((tab) => tab.id === id && Boolean(tab.failed) !== failed)) return;
    this.change({ tabs: tabs.map((tab) => (tab.id === id ? { ...tab, failed } : tab)) });
  };

  // Whether Claude waits on you in a tab to allow or deny something, as its chat reports
  // it.
  readonly updateAsking = (id: number, asking: boolean) => {
    const { tabs } = this.now;
    if (!tabs.some((tab) => tab.id === id && Boolean(tab.asking) !== asking)) return;
    this.change({
      tabs: tabs.map((tab) => (tab.id === id ? { ...tab, asking } : tab)),
      tasks: this.tasksAfter(asking ? 'asking' : 'working', id),
    });
  };

  // What Claude is doing in a tab, as its chat reports it: working from when you send it
  // a message (at) until it's done, through any queued messages (at, when its answer
  // came), which leaves the tab unread unless you're in its chat (see above). A message no
  // longer waits its turn once Claude works on it, and nor does an answer once Claude is
  // done, as when you stop it.
  readonly updateWorking = (id: number, working: boolean, at: number) => {
    const { tabs } = this.now;
    const openTabId = this.openTabId;
    const failed = tabs.find((tab) => tab.id === id)?.failed;
    this.change({
      tabs: tabs.map((tab) => {
        if (tab.id !== id) return tab;
        const waiting = tab.waiting?.answered === working ? tab.waiting : undefined;
        return working
          ? { ...tab, working, waiting, lastMessageAt: at }
          : { ...tab, working, waiting, answeredAt: at, unseen: id !== openTabId };
      }),
      tasks: this.tasksAfter(working ? 'working' : failed ? 'failed' : 'done', id),
    });
  };

  // Tells you, with a notification from the system, that Claude is done in a tab and
  // waits for you, as its chat reports it: it answered, or it ran into a problem
  // (failed).
  readonly notifyTabDone = (id: number, failed: boolean) => {
    const tab = this.now.tabs.find((each) => each.id === id);
    if (tab) Notifications.notifyDone(tab, failed);
  };

  // Tells you, with a notification from the system, that Claude waits on you in a tab to
  // allow or deny something, or to answer its questions, as its chat reports it, with
  // what it asks (request).
  readonly notifyTabPermission = (id: number, request: PermissionRequest) => {
    const tab = this.now.tabs.find((each) => each.id === id);
    if (tab) Notifications.notifyPermission(tab, request);
  };

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getNow = () => this.now;

  // The sessions with changes made, unless none of them changes anything. Coming into a
  // tab's chat marks it read, however you came (see above), in the same change, so its row
  // is never drawn unread while you're in it. The tabs are saved when they, the projects,
  // the hosts, the tasks, the one you're writing or the tab selected changed, and what the
  // panel shows and the Settings page's tab when they changed.
  private change(changes: Partial<SessionsNow>) {
    const before = this.now;
    const now = { ...before, ...changes };
    const openTabId = Sessions.openTabIdOf(now);
    if (openTabId !== null && openTabId !== Sessions.openTabIdOf(before)) now.tabs = Sessions.withRead(now.tabs, openTabId);
    const openTaskId = Sessions.openTaskIdOf(now);
    const toSave =
      now.tabs !== before.tabs ||
      now.selectedId !== before.selectedId ||
      now.projects !== before.projects ||
      now.hosts !== before.hosts ||
      now.tasks !== before.tasks ||
      now.taskDraft !== before.taskDraft;
    const pageChanged = now.page !== before.page || openTaskId !== Sessions.openTaskIdOf(before);
    if (!toSave && !pageChanged && now.settingsTab === before.settingsTab) return;
    this.now = now;
    if (toSave) this.save();
    if (pageChanged) Sessions.keepPage(now.page, openTaskId);
    if (now.settingsTab !== before.settingsTab) Sessions.keepSettingsTab(now.settingsTab);
    for (const listener of this.listeners) listener();
  }

  private save() {
    const { tabs, selectedId, projects, hosts, tasks, taskDraft } = this.now;
    this.store.saveTabs({
      tabs,
      selectedId,
      nextId: this.tabIdSource.upcoming(),
      projects,
      nextProjectId: this.projectIdSource.upcoming(),
      hosts,
      nextHostId: this.hostIdSource.upcoming(),
      tasks,
      nextTaskId: this.taskIdSource.upcoming(),
      taskDraft,
    });
  }

  // A new tab, in the project with the ID projectId or in none (null), with the next ID.
  private newTab(projectId: number | null): Tab {
    const id = this.tabIdSource.newId();
    return { id, title: `Session ${id}`, projectId };
  }

  // A new task as you've written it (draft), without the spaces around its name, with the
  // next ID: with no status or priority, created now.
  private newTask(draft: TaskDraft): Task {
    return { ...draft, id: this.taskIdSource.newId(), name: draft.name.trim(), status: 'none', priority: 'none', createdAt: Date.now() };
  }

  // The tabs, for Claude to start on each of tasks now (taskStartedAt): in the tab it has
  // in its project, or in a new one after the others, named after the task (see above). A
  // tab that a task has in another project, from before you put the task in this one, stays
  // there, no longer on the task.
  private withTabsOn(tasks: Task[]): Tab[] {
    const taskStartedAt = Date.now();
    let { tabs } = this.now;
    for (const task of tasks) {
      const had = tabs.find((tab) => tab.taskId === task.id);
      if (had?.projectId === task.projectId) {
        tabs = tabs.map((each) => (each === had ? { ...each, taskStartedAt } : each));
        continue;
      }
      const tab = this.newTab(task.projectId);
      const title = Sessions.titleFrom(task.name) || Sessions.titleFrom(task.description) || tab.title;
      tabs = [
        ...tabs.map((each) => (each === had ? { ...each, taskId: undefined } : each)),
        { ...tab, title, renamed: true, taskId: task.id, taskStartedAt },
      ];
    }
    return tabs;
  }

  // Which sessions of a tab's project may run now (see ConcurrencyLimit). In no project, a
  // session always may.
  private concurrencyLimitOf(tab: Tab) {
    const project = this.projectOf(tab);
    const tabs = project ? this.now.tabs.filter((each) => each.projectId === project.id) : [tab];
    return new ConcurrencyLimit(tabs, project?.maxConcurrentSessions);
  }

  // The tasks, once event has happened in the tab whose ID is id (see TaskProgress).
  private tasksAfter(event: TaskEvent, id: number) {
    const { tabs, tasks } = this.now;
    return TaskProgress.after(event, tabs.filter((tab) => tab.id === id), tasks);
  }

  // The projects, with the one whose ID is projectId opened if it's folded, to show a tab
  // in it, a new one or one you open from outside the sidebar. A tab in no project (null)
  // has nothing to open, and the projects stay as they are when there's nothing to open.
  private withProjectOpen(projectId: number | null) {
    const { projects } = this.now;
    if (!projects.some((project) => project.id === projectId && !project.open)) return projects;
    return projects.map((project) => (project.id === projectId ? { ...project, open: true } : project));
  }

  // Deletes the chats of the tabs in the projects with the IDs ids, and gives back the
  // changes that take the projects and their tabs out of the sessions, and leave the
  // projects' tasks, and the one you're writing, in no project, for the caller to make. When
  // the tab you're in goes with them, the first tab left is selected, or a new one when none
  // is.
  private deleteProjects(ids: number[]): Partial<SessionsNow> {
    if (ids.length === 0) return {};
    const { tabs, selectedId, projects, taskDraft } = this.now;
    const inThem = (tab: Tab) => tab.projectId != null && ids.includes(tab.projectId);
    const gone = tabs.filter(inThem);
    const rest = tabs.filter((tab) => !inThem(tab));
    for (const tab of gone) this.store.deleteChat(tab.id);
    const kept = {
      projects: projects.filter((project) => !ids.includes(project.id)),
      tasks: Sessions.withProjectsGone(TaskProgress.after('deleted', gone, this.now.tasks), ids),
      taskDraft: Sessions.withProjectsGone([taskDraft], ids)[0],
    };
    if (rest.length === 0) {
      const tab = this.newTab(null);
      return { ...kept, tabs: [tab], selectedId: tab.id };
    }
    return { ...kept, tabs: rest, selectedId: gone.some((tab) => tab.id === selectedId) ? rest[0].id : selectedId };
  }

  // Removes the worktrees of the forks among gone, the tabs being deleted. A tab without a
  // worktree has no folder of its own, and works in its project's, which stays. A worktree
  // stays while another tab works in it, as a fork of a fork does when git ignores the
  // folder that they work in there (see forkTab).
  private removeWorktreesOf(gone: Tab[]) {
    for (const tab of gone) {
      const { folder, projectId } = tab;
      const stillUsed = this.now.tabs.some((each) => !gone.includes(each) && each.projectId === projectId && each.folder === folder);
      if (folder !== undefined && !stillUsed) Sessions.removeWorktree(folder, this.hostOf(tab)?.id);
    }
  }

  // The tab whose chat you're in, in now (see openTabId).
  private static openTabIdOf(now: SessionsNow) {
    return now.page === 'chat' ? now.selectedId : null;
  }

  // The task whose page is open, in now (see openTaskId).
  private static openTaskIdOf(now: SessionsNow) {
    return now.page === 'task' ? now.openTaskId : null;
  }

  // The tasks, or the one you're writing, with those for any of the projects whose IDs are
  // ids, which are going, in no project. When there are none, they're the same list.
  private static withProjectsGone<T extends TaskDraft>(tasks: T[], ids: number[]) {
    const forThem = (task: T) => task.projectId !== null && ids.includes(task.projectId);
    return tasks.some(forThem) ? tasks.map((task) => (forThem(task) ? { ...task, projectId: null } : task)) : tasks;
  }

  // The tabs, with the one whose ID is id marked read (see above). When it's read
  // already, they're the same list, so the tabs aren't saved again when nothing has
  // changed.
  private static withRead(tabs: Tab[], id: number) {
    return tabs.some((tab) => tab.id === id && tab.unseen)
      ? tabs.map((tab) => (tab.id === id ? { ...tab, unseen: false } : tab))
      : tabs;
  }

  // The tabs, with tab put right under the one whose ID is id.
  private static withTabUnder(tabs: Tab[], id: number, tab: Tab) {
    return tabs.toSpliced(tabs.findIndex((each) => each.id === id) + 1, 0, tab);
  }

  // The tabs in the order of ids, and after them, in the order they were, any that aren't
  // in it.
  private static inOrder(tabs: Tab[], ids: number[]) {
    const place = new Map(ids.map((id, index) => [id, index]));
    return [...tabs].sort((a, b) => (place.get(a.id) ?? Infinity) - (place.get(b.id) ?? Infinity));
  }

  // The tab you go to when the one with the ID id, which you're in, is deleted from tabs,
  // leaving rest: the one below it in its list, or above it when it was last, or else the
  // first tab left.
  private static tabInPlaceOf(tabs: Tab[], id: number, rest: Tab[]) {
    const projectId = tabs.find((tab) => tab.id === id)?.projectId;
    const list = tabs.filter((tab) => tab.projectId === projectId);
    const index = list.findIndex((tab) => tab.id === id);
    return list[index + 1] ?? list[index - 1] ?? rest[0];
  }

  // Removes the worktree of a fork that worked in folder, with any changes in it, on the
  // host whose ID is hostId, or on the local machine (see Worktrees.remove in
  // host/src/worktrees/worktrees.ts).
  private static removeWorktree(folder: string, hostId: number | undefined) {
    window.forks.removeWorktree(folder, hostId).catch((error: unknown) => console.error("Couldn't remove a fork's worktree:", error));
  }

  // What the panel shows as the page starts: what it showed before a reload, or the chat.
  // A task's page shows again only while there's still a task with the ID taskId among
  // tasks, and the Tasks page in its place otherwise.
  private static openingPage(tasks: Task[], taskId: number | null): Page {
    const kept = sessionStorage.getItem(Sessions.PAGE_KEY);
    if (kept === 'task') return tasks.some((task) => task.id === taskId) ? 'task' : 'tasks';
    return kept === 'skills' || kept === 'performance' || kept === 'settings' || kept === 'tasks' || kept === 'new-task' ? kept : 'chat';
  }

  // The ID of the task whose page was open before a reload, or null.
  private static openingTaskId() {
    const kept = Number(sessionStorage.getItem(Sessions.TASK_KEY));
    return Number.isSafeInteger(kept) && kept > 0 ? kept : null;
  }

  // Keeps what the panel shows (page), with the ID of the task whose page it is (taskId),
  // for openingPage and openingTaskId to find after a reload.
  private static keepPage(page: Page, taskId: number | null) {
    sessionStorage.setItem(Sessions.PAGE_KEY, page);
    if (taskId === null) sessionStorage.removeItem(Sessions.TASK_KEY);
    else sessionStorage.setItem(Sessions.TASK_KEY, String(taskId));
  }

  // The tab the Settings page shows as the page starts: the one it showed before a
  // reload, or Updates.
  private static openingSettingsTab(): SettingsTab {
    const kept = sessionStorage.getItem(Sessions.SETTINGS_TAB_KEY);
    return kept === 'usage' || kept === 'in-development' ? kept : 'updates';
  }

  // Keeps the tab the Settings page shows (tab), for openingSettingsTab to find after a
  // reload.
  private static keepSettingsTab(tab: SettingsTab) {
    sessionStorage.setItem(Sessions.SETTINGS_TAB_KEY, tab);
  }

  // Whether something saved as a project is one: { id, name, path, open }, and hostId when
  // it's on a host.
  private static isProject(project: Project) {
    return (
      Number.isSafeInteger(project?.id) &&
      typeof project.name === 'string' &&
      typeof project.path === 'string' &&
      (project.hostId === undefined || Number.isSafeInteger(project.hostId))
    );
  }

  // Whether host is a container that the app reaches where the line reach does (see
  // HostLine).
  private static isContainerAt(host: Host, reach: string | undefined) {
    return !host.linux && host.reach !== undefined && reach !== undefined && HostLine.reachSame(host.reach, reach);
  }

  // Whether host is a Linux host whose SSH server is at address, on port.
  private static isLinuxHostAt(host: Host, address: string, port: number) {
    return host.linux?.port === port && host.address.toLowerCase() === address.trim().toLowerCase();
  }

  // Whether something saved as a host is one: { id, name, address }, with reach, or for a
  // Linux host, linux: { user, port }.
  private static isHost(host: Host) {
    return (
      Number.isSafeInteger(host?.id) &&
      typeof host.name === 'string' &&
      typeof host.address === 'string' &&
      (host.reach === undefined || typeof host.reach === 'string') &&
      (host.linux === undefined || (typeof host.linux?.user === 'string' && Number.isSafeInteger(host.linux?.port)))
    );
  }

  // Whether something saved as a task is one: a task as you write it, with an ID, and with
  // the rest when it was saved after tasks had them (see SavedTask).
  private static isTask(task: SavedTask) {
    return Number.isSafeInteger(task?.id) && Sessions.isTaskDraft(task);
  }

  // Whether something saved as the task you're writing is one: { name, description,
  // projectId }, with images when any were added.
  private static isTaskDraft(draft: TaskDraft | undefined): draft is TaskDraft {
    return (
      typeof draft?.name === 'string' &&
      typeof draft.description === 'string' &&
      (draft.images === undefined || (Array.isArray(draft.images) && draft.images.every(Sessions.isTaskImage))) &&
      (draft.projectId === null || Number.isSafeInteger(draft.projectId))
    );
  }

  // Whether something saved as a task's image is one: { name, size, path }.
  private static isTaskImage(image: TaskImage | undefined) {
    return typeof image?.name === 'string' && typeof image.size === 'number' && typeof image.path === 'string';
  }

  // The tabs, projects, hosts and tasks the app opens with: the ones it had when it last
  // closed (saved; see SessionStore), with the tab that was selected, or else one new tab
  // and no projects, hosts or tasks. nextId, nextProjectId, nextHostId and nextTaskId are
  // the IDs the next new tab, project, host and task get. A tab whose conversation
  // reopens ending in an error starts marked failed, so its alert is there from the start
  // rather than popping in, as does one the app was closed on while Claude was at work
  // (cutShort, see RestoredChats.opened), which also starts unread, as the note saying so
  // is new. A tab whose session waited its turn is in line still, as it was, unless it was
  // cut short, as an answer of yours that waits goes with what Claude asked. Tabs saved
  // before tabs kept unseen were unread while an answer had come since you last left them
  // (seenAt). One still named as new tabs once were, such as Tab 3, is named as they are
  // now, Session 3. A project on a host that's gone is gone too, and a tab or a task in a
  // project that's gone is in none, as is the task you're writing (taskDraft), which is
  // empty when none was saved. A task with neither a name nor a description is gone, as New
  // task used to create one before you'd written any of it.
  // One saved before tasks had a status, a priority and a time they were created has
  // neither a status nor a priority, and was created now. One at To do that no tab works
  // on, from before that had Claude pick it up, has no status either, so Claude doesn't
  // start on it as the app opens. A task whose tab was cut short is left as an error in
  // the tab leaves it (see TaskProgress).
  private static openingTabs(saved: SavedSessions | undefined): OpenTabs {
    const hosts = (saved?.hosts ?? []).filter(Sessions.isHost);
    const hostIds = new Set(hosts.map((host) => host.id));
    const projects = (saved?.projects ?? []).filter(
      (project) => Sessions.isProject(project) && (project.hostId === undefined || hostIds.has(project.hostId)),
    );
    const projectIds = new Set(projects.map((project) => project.id));
    const projectIdOf = ({ projectId }: TaskDraft) => (projectId !== null && projectIds.has(projectId) ? projectId : null);
    const tabs = (saved?.tabs?.length ? saved.tabs : [Sessions.FIRST_TAB]).map(({ seenAt, ...tab }) => {
      const chat = saved?.chats?.[tab.id];
      return {
        ...tab,
        title: tab.title === `Tab ${tab.id}` && !tab.renamed ? `Session ${tab.id}` : tab.title,
        projectId: tab.projectId != null && projectIds.has(tab.projectId) ? tab.projectId : null,
        failed: RestoredChats.messagesOf(chat).at(-1)?.role === 'error',
        unseen: Boolean(chat?.cutShort) || (tab.unseen ?? (tab.answeredAt ?? 0) > (seenAt ?? 0)),
        waiting: chat?.cutShort ? undefined : tab.waiting,
      };
    });
    const selectedId = saved && tabs.some((tab) => tab.id === saved.selectedId) ? saved.selectedId : tabs[0].id;
    const now = Date.now();
    const withTab = new Set(tabs.map((tab) => tab.taskId));
    const savedTasks = (saved?.tasks ?? [])
      .filter((task) => Sessions.isTask(task) && `${task.name}${task.description}`.trim())
      .map(
        (task): Task => ({
          ...task,
          projectId: projectIdOf(task),
          status: task.status === undefined || (task.status === 'todo' && !withTab.has(task.id)) ? 'none' : task.status,
          priority: task.priority ?? 'none',
          createdAt: task.createdAt ?? now,
        }),
      );
    const cutShort = tabs.filter((tab) => saved?.chats?.[tab.id]?.cutShort);
    const tasks = TaskProgress.after('failed', cutShort, savedTasks);
    const draft = Sessions.isTaskDraft(saved?.taskDraft) ? saved.taskDraft : Sessions.EMPTY_DRAFT;
    const taskDraft = { ...draft, projectId: projectIdOf(draft) };
    const nextId = Math.max(saved?.nextId ?? 0, ...tabs.map((tab) => tab.id + 1));
    const nextProjectId = Math.max(saved?.nextProjectId ?? 0, 1, ...projects.map((project) => project.id + 1));
    const nextHostId = Math.max(saved?.nextHostId ?? 0, 1, ...hosts.map((host) => host.id + 1));
    const nextTaskId = Math.max(saved?.nextTaskId ?? 0, 1, ...tasks.map((task) => task.id + 1));
    return { tabs, selectedId, nextId, projects, nextProjectId, hosts, nextHostId, tasks, nextTaskId, taskDraft };
  }

  // Text as a tab's name, such as a message or a name /rename gave: on one line, and cut
  // to MAX_TITLE characters.
  private static titleFrom(text: string) {
    return Array.from(text.replace(/\s+/g, ' ').trim()).slice(0, Sessions.MAX_TITLE).join('');
  }
}
