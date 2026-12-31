// The sessions, each a tab, with the projects and hosts they're in, and what the panel
// beside the sidebar shows (page): the chat of the tab you're in (openTabId), or a page.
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
// starts with one new tab in it, and its page opens (see below), whose New session goes to
// that tab. A tab in a project works in the project's folder: its chat starts claude
// there, as if claude were started from that folder. A tab in none works where the app was
// started. A fork with a worktree works in the worktree's copy of the folder it was forked
// from (folder), whichever it's in. Deleting a project deletes its tabs, and its forks'
// worktrees, but not its folder. Removing a host deletes its projects from the app alone,
// and changes nothing on the host.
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
// teammate: { id, name, description, images, projectId, status, priority, createdAt,
// createdBy, changedBy }, projectId being the project it's for, left out for none, status where
// it stands (see Task), none for a new one, priority how much it matters, createdAt when it was
// created, createdBy the session whose Claude created it, when it wasn't you, and changedBy the
// one whose Claude changed what one of yours says. A click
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
// restarted; only the page's Cancel discards it (discardTaskDraft). After any of the three,
// the next draft starts with the project you last picked there, as the user asked. A name
// typed into the Tasks page's last row creates a task there at once (createTaskNamed), in no
// project, and leaves the draft alone.
//
// The All projects row, over Tasks, opens the Projects page in the chat's place too (page
// 'projects'), and the Hosts row, under Tasks, the Hosts page (page 'hosts'). A click on a host
// there opens the host's page in its table's place (openHost, openHostId), whose back button
// goes back to the table, as the Hosts row does. Either stays open through a reload.
//
// Setting a task to To do has Claude pick it up, as the user asked: it gets a tab of its
// own, in its project, named after it, whose chat asks Claude to work on it (taskId,
// taskPromptOf), while you stay on the page you're on. The task's row on the Tasks page
// then has a button that opens the tab (selectTab). A task has one tab at a time, so one
// set to To do again goes to the tab it has, once Claude is done there, unless you've put
// it in another project since. As Claude starts on it, the task's row on the Tasks page
// and its tab's in the sidebar light up together (taskStartedAt), so you see which session
// has it. Its status then follows what happens in the tab (see TaskProgress), and Claude
// sets it too. Deleting the tab leaves the status as it was (see DeletedSessions).
//
// A project has a page too (see ProjectPage), as the user picked in a design review, where
// you turn your skills, MCP servers and plugins on and off in it, and change its settings.
// It opens once New project has created the project (addProject), and from its menu's
// Project settings, a chat's Change limit and a chat's + menu (openProject). It opens over
// whatever the panel shows, which stays as you left it under it (pageUnder), for its way
// back to go back to (closeProject). The sidebar can open another project's page over it,
// and so on (projectPages), each going back to the one it was opened over. A chat or
// another page that opens closes them all. They stay open through a reload.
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
import { useContext } from 'react';
import type { ForkResult } from '@/lib/interfaces/ForkResult';
import type { OpenProjectPage } from '@/lib/interfaces/OpenProjectPage';
import type { Chat, Host, HostAddress, MessagePicks, NewHost, NewProject, PermissionRequest, ProjectAccess, ProjectFolderSettings, SavedChats, SavedSessions, Tab, Task, TaskDraft } from '@/lib/bridge';
import type { TaskContents } from '@/lib/interfaces/TaskContents';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { SessionStore } from '@/services/session-store/sessionStore';
import { LocalMachine } from '@/lib/localMachine';
import type { PanelPage } from '@/lib/panel-pages/panelPage';
import { PanelPages } from '@/lib/panel-pages/panelPages';
import { ProjectSwitches } from '@/lib/projectSwitches';
import { ProjectPageTabs } from '@/lib/project-tabs/projectPageTabs';
import type { ProjectTab } from '@/lib/project-tabs/projectTab';
import { ServiceContext } from '@/lib/serviceContext';
import { TaskFields } from '@/lib/taskFields';
import type { SettingsTab } from '@/lib/settings-tabs/settingsTab';
import { SettingsPageTabs } from '@/lib/settings-tabs/settingsPageTabs';
import { ClaudeConversation } from './claudeConversation';
import { ConcurrencyLimit } from './concurrencyLimit';
import { DeletedSessions } from './deletedSessions';
import { ForkWorktrees } from './forkWorktrees';
import { HostList } from './hostList';
import { ItemFactory } from './itemFactory';
import { ItemName } from './itemName';
import type { SessionsNow } from './interfaces/SessionsNow';
import { KeptPage } from './keptPage';
import { Notifications } from './notifications';
import { OpeningSessions } from './openingSessions';
import { PanelName } from './panelName';
import { ProjectAccessList } from './projectAccessList';
import { ProjectList } from './projectList';
import { ProjectPageList } from './projectPageList';
import { TabList } from './tabList';
import { TaskOrder } from './taskOrder';
import type { TaskEvent } from './task-progress/taskEvent';
import { TaskProgress } from './task-progress/taskProgress';
import { TaskPrompt } from './taskPrompt';
import { TaskStarts } from './taskStarts';
import { TaskTabs } from './taskTabs';

export class Sessions {
  // Hands the one Sessions down from renderer.tsx to the main page. It holds nothing
  // outside it, where there's none.
  static readonly Context = ServiceContext.create<Sessions>();

  // Where the sessions are saved as they change.
  private readonly store: SessionStore;
  // Each tab's conversation as the app opened with it, by the tab's ID (see SavedChats).
  private readonly openingChats: SavedChats;
  private now: SessionsNow;
  // Where new tabs, projects, hosts and tasks come from.
  private readonly items: ItemFactory;
  // What has the page drawn again each time the sessions change.
  private readonly changes = new ChangeNotifier();

  // The sessions the app opens with, from those it last closed with (saved), which are
  // saved to store as they change. Opening on a tab's chat marks it read (see above).
  constructor(store: SessionStore, saved?: SavedSessions) {
    this.store = store;
    this.openingChats = saved?.chats ?? {};
    const keptTaskId = KeptPage.taskId();
    const opening = OpeningSessions.from(saved);
    this.items = new ItemFactory(opening);
    const page = KeptPage.page(opening.tasks, keptTaskId);
    const projectPages = KeptPage.projectPages(opening.projects);
    this.now = {
      tabs: page === PanelPages.CHAT && projectPages.length === 0 ? TabList.withRead(opening.tabs, opening.selectedId) : opening.tabs,
      selectedId: opening.selectedId,
      projects: opening.projects,
      hosts: opening.hosts,
      tasks: opening.tasks,
      taskDraft: opening.taskDraft,
      projectAccess: opening.projectAccess,
      page,
      projectPages,
      settingsTab: KeptPage.settingsTab(),
      ...(page === PanelPages.TASK && { openTaskId: keptTaskId }),
      openHostId: KeptPage.hostId(),
    };
    this.save();
    // A notification you click opens its tab, unless the tab has been deleted since. It
    // does so for as long as the page is open, as the page has one Sessions all along.
    Notifications.onOpen((id) => {
      if (this.now.tabs.some((tab) => tab.id === id)) this.selectTab(id);
    });
    // What Claude changes of a task, the one its session works on or another, such as its
    // status or its description (see SetTaskStatusTool and UpdateTaskTool in
    // src/lib/app-mcp-server/), is so from then on, unless you've just set the task to To do,
    // for a session to pick it up as it was.
    store.onTaskChanged((id, changes) => {
      const task = this.now.tasks.find((each) => each.id === id);
      if (!task || TaskFields.waitsToBePickedUp(task)) return;
      const { projectId } = changes;
      this.changeTasks([id], projectId === undefined ? changes : { ...changes, projectId: ProjectList.idForTask(this.now.projects, projectId) });
    });
    // A task Claude creates, in any session (see CreateTaskTool there), goes after the others,
    // with no status, so Claude starts on it only once you've set it to To do.
    store.onTaskCreated((task) => {
      this.change({ tasks: [...this.now.tasks, this.items.taskFromClaude(task, this.now.projects)] });
    });
    // Tasks Claude deletes, once you've allowed it in a chat (see DeleteTasksTool there), go as
    // those you delete yourself do.
    store.onTasksDeleted(this.deleteTasks);
    // What you let the sessions in a project read, as Claude asks you to in a chat (see
    // RequestAccessTool there), holds until you revoke it, unless either project has been
    // deleted since Claude asked.
    store.onAccessAllowed((access) => {
      this.change({ projectAccess: ProjectAccessList.among([...this.now.projectAccess, access], this.now.projects) });
    });
  }

  // The Sessions that renderer.tsx made, for the main page, which draws again each time
  // the sessions change.
  static useSessions(): Sessions {
    const sessions = useContext(Sessions.Context);
    if (!sessions) throw new Error('useSessions found no Sessions.Context above it (see renderer.tsx).');
    ChangeNotifier.useChanges(sessions.changes);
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

  // Which projects' sessions you've let read those in another, the first you allowed first.
  get projectAccess() {
    return this.now.projectAccess;
  }

  // What the panel shows: the chat of the tab selected, a page in its place, or a project's
  // page over either.
  get page() {
    return this.now.projectPages.length > 0 ? PanelPages.PROJECT : this.now.page;
  }

  // What the panel shows under the projects' pages that are open, which they go back to: the
  // chat of the tab selected, or a page in its place. While none is open, it's what the panel
  // shows (page).
  get pageUnder() {
    return this.now.page;
  }

  // The projects' pages that are open, each over the one before it, the last of them the one
  // that the panel shows.
  get projectPages() {
    return this.now.projectPages;
  }

  // The project whose page the panel shows, by its ID, or undefined while it shows a chat or
  // another page.
  get openProjectId() {
    return this.now.projectPages.at(-1)?.projectId;
  }

  // What the way back of a project's page that's open (page, one of projectPages) goes back to,
  // by its name: the project whose page it opened over, or what the panel shows under them all.
  readonly backFrom = (page: OpenProjectPage) => {
    const { projectPages, projects } = this.now;
    const under = projectPages[projectPages.indexOf(page) - 1];
    return under ? (projects.find((project) => project.id === under.projectId)?.name ?? '') : PanelName.of(this.now);
  };

  // The task whose page the panel shows, or has under a project's page, by its ID, or undefined
  // while it shows a chat or another page.
  get openTaskId() {
    return Sessions.openTaskIdOf(this.now);
  }

  // The task whose page that is, or undefined while the panel shows a chat or another
  // page.
  get openTask() {
    const id = this.openTaskId;
    return this.now.tasks.find((task) => task.id === id);
  }

  // The host whose page the panel shows, or has under a project's page, by its ID, or the local
  // machine's own (see LocalMachine), or undefined while it shows the Hosts page's table, a chat
  // or another page.
  get openHostId() {
    return Sessions.openHostIdOf(this.now);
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

  // A new tab, in the project with the ID projectId or in none (left out), selected.
  readonly addTab = (projectId?: number) => {
    const tab = this.items.newTab(projectId);
    this.change({
      tabs: [...this.now.tabs, tab],
      selectedId: tab.id,
      page: PanelPages.CHAT,
      projects: ProjectList.withOpen(this.now.projects, projectId),
    });
  };

  // The project a tab is in, or undefined for a tab in none.
  readonly projectOf = (tab: Tab) => {
    return this.now.projects.find((project) => project.id === tab.projectId);
  };

  // The folder a tab's chat works in: a fork's own, or the one its project had when its
  // conversation began, or its project's, or undefined for a tab in no project, whose chat
  // works where the app started.
  readonly folderOf = (tab: Tab) => {
    return tab.folder ?? tab.projectFolder ?? this.projectOf(tab)?.path;
  };

  // Whether a tab has a conversation with Claude, as its chat last saved it, or as the app
  // opened with it (see ClaudeConversation).
  private readonly hasConversation = (tab: Tab) => {
    return ClaudeConversation.isIn(this.store.keptChat(tab.id) ?? this.openingChats[tab.id]);
  };

  // The host a tab's chat runs on, as its project is on it, or undefined for the local
  // machine.
  readonly hostOf = (tab: Tab) => {
    const hostId = this.projectOf(tab)?.hostId;
    return hostId === undefined ? undefined : this.now.hosts.find((host) => host.id === hostId);
  };

  // The ID of that host, or undefined for the local machine.
  private readonly hostIdOf = (tab: Tab) => this.hostOf(tab)?.id;

  // Where a tab's session is in its project's line while it waits its turn to run (see
  // ConcurrencyLimit), or undefined while it doesn't.
  readonly positionInLineOf = (tab: Tab) => {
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
    return task?.status === 'todo' ? TaskPrompt.of(task, tab) : undefined;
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
  // in app/host/src/worktrees/worktrees.ts), so the fork and the tab never change each other's
  // files; and its Claude is told the folders the conversation worked in before
  // (formerFolders). Otherwise the fork works in the tab's folder too, the one it kept from
  // before its project's folder changed included. Its chat starts from
  // chat, which is saved for it first, with picks picked in its text box. Resolves with what
  // kept the fork from opening ({ error }), such as a host that's offline, or with {}.
  readonly forkTab = async (id: number, chat: Chat, picks: MessagePicks): Promise<ForkResult> => {
    const source = this.now.tabs.find((tab) => tab.id === id);
    if (!source) return {};
    const hostId = this.hostOf(source)?.id;
    const made = await ForkWorktrees.make(this.folderOf(source), hostId);
    if (made.error !== undefined) return { error: made.error };
    // The tab may have been deleted meanwhile, with its project or on its own.
    if (!this.now.tabs.some((tab) => tab.id === id)) {
      if (made.folder !== undefined) ForkWorktrees.remove(made.folder, hostId);
      return {};
    }
    const { folder, formerFolders, projectFolder } =
      made.folder === undefined || made.from === undefined ? source : { folder: made.folder, formerFolders: [...(source.formerFolders ?? []), made.from], projectFolder: undefined };
    const tab: Tab = { ...this.items.newTab(source.projectId), title: ItemName.from(`Fork of ${source.title}`), folder, formerFolders, projectFolder };
    this.store.saveChat(tab.id, chat);
    this.store.keep(tab.id, 'draft', { text: '', files: [], ...picks });
    this.change({
      tabs: TabList.withTabUnder(this.now.tabs, id, tab),
      selectedId: tab.id,
      page: PanelPages.CHAT,
      projects: ProjectList.withOpen(this.now.projects, source.projectId),
    });
    return {};
  };

  // The tab you open from the sidebar, from its task's row on the Tasks page or from a
  // notification, which marks it read, as you've opened its answer, even when you're in it
  // already. Its project opens if it's folded, to show it in the sidebar.
  readonly selectTab = (id: number) => {
    const projectId = this.now.tabs.find((tab) => tab.id === id)?.projectId;
    this.change({
      selectedId: id,
      page: PanelPages.CHAT,
      tabs: TabList.withRead(this.now.tabs, id),
      projects: ProjectList.withOpen(this.now.projects, projectId),
    });
  };

  // A page that opens in the chat's place: the Projects page, the Tasks page, the Hosts page,
  // on its table, the Skills page, the Performance page or the Settings page, which opens on
  // its Updates tab, from the sidebar; the Tasks page or the Hosts page again, from a page it
  // opened in its own place; or the page New task opens, with what you've written there so far.
  readonly openPage = (next: PanelPage) => {
    this.change(next === PanelPages.SETTINGS ? { page: next, settingsTab: SettingsPageTabs.UPDATES } : { page: next, openHostId: undefined });
  };

  // The host you open from the Hosts page, by its ID, or the local machine by its own, whose page
  // opens in its table's place.
  readonly openHost = (id: number) => {
    this.change({ page: PanelPages.HOSTS, openHostId: id });
  };

  // What you write or pick on the page New task opens.
  readonly changeTaskDraft = (changes: Partial<TaskDraft>) => {
    this.change({ taskDraft: { ...this.now.taskDraft, ...changes } });
  };

  // Creates the task you wrote on the page New task opens, which is then empty for the next
  // one but for its project, and goes back to the Tasks page.
  readonly createTask = () => {
    const task = this.items.newTask(this.now.taskDraft);
    this.change({ tasks: [...this.now.tasks, task], taskDraft: this.nextTaskDraft(), page: PanelPages.TASKS });
  };

  // Creates the task you wrote on the page New task opens, at To do, for Claude to start on
  // it at once, and goes back to the Tasks page.
  readonly createAndStartTask = () => {
    const task: Task = { ...this.items.newTask(this.now.taskDraft), status: 'todo' };
    this.change({ tasks: [...this.now.tasks, task], tabs: TaskTabs.withStarted(this.now.tabs, [task], this.items), taskDraft: this.nextTaskDraft(), page: PanelPages.TASKS });
  };

  // Discards what you wrote on the page New task opens, but for the project you picked, and
  // goes back to the Tasks page.
  readonly discardTaskDraft = () => {
    this.change({ taskDraft: this.nextTaskDraft(), page: PanelPages.TASKS });
  };

  // Creates a task named name, typed into the Tasks page, which stays open.
  readonly createTaskNamed = (name: string) => {
    this.change({ tasks: [...this.now.tasks, this.items.newTask({ ...OpeningSessions.EMPTY_DRAFT, name })] });
  };

  // The task you open from the Tasks page, whose page opens in its place.
  readonly selectTask = (id: number) => {
    if (!this.now.tasks.some((task) => task.id === id)) return;
    this.change({ page: PanelPages.TASK, openTaskId: id });
  };

  // What you type or pick for the tasks with the IDs ids, in their rows, in the bar for
  // the rows selected, or on a task's page, which changes each of them alike. Those that
  // Claude starts on then (see TaskStarts) have a tab each, for Claude to pick them up in
  // it.
  readonly changeTasks = (ids: number[], changes: Partial<TaskContents>) => {
    const before = this.now.tasks;
    const tasks = before.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task));
    const started = TaskStarts.of(before, tasks, ids, changes);
    this.change({ tasks: DeletedSessions.unmarked(tasks, started), tabs: TaskTabs.withStarted(this.now.tabs, started, this.items) });
  };

  // The task you dragged, the one with the ID id, to the position of the one with the ID
  // overId (see TaskOrder).
  readonly moveTask = (id: number, overId: number) => {
    this.change({ tasks: TaskOrder.withMoved(this.now.tasks, id, overId) });
  };

  // The task of the tab whose ID is id is picked up, as the tab's chat has just asked Claude
  // to work on it (see taskPromptOf).
  readonly updatePickedUp = (id: number) => {
    this.change({ tasks: this.tasksAfter(TaskProgress.PICKED_UP, id) });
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
      ...(answered ? { tasks: this.tasksAfter(TaskProgress.WORKING, id) } : {}),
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
    this.change({ tasks: this.tasksAfter(TaskProgress.STOPPED_WAITING, id) });
  };

  // The tasks with the IDs ids go. Deleting the one whose page is open goes back to the
  // Tasks page, under the projects' pages open over it.
  readonly deleteTasks = (ids: number[]) => {
    const { projectPages } = this.now;
    const tasks = this.now.tasks.filter((task) => !ids.includes(task.id));
    const openTaskId = this.openTaskId;
    this.change(openTaskId !== undefined && ids.includes(openTaskId) ? { tasks, page: PanelPages.TASKS, projectPages } : { tasks });
  };

  // Opens the Settings page on one of its tabs (tab), as the usage-limit indicator opens
  // its Usage tab, or as you pick one of its tabs.
  readonly openSettings = (tab: SettingsTab) => {
    this.change({ page: PanelPages.SETTINGS, settingsTab: tab });
  };

  // Opens the page of the project with the ID projectId, over what the panel shows: on Skills, or on
  // another of its tabs (tab), with the cursor in the limit on its concurrent sessions when that's
  // what you came to change (startsOnLimit; see OpenProjectPage).
  readonly openProject = (projectId: number, tab = ProjectPageTabs.SKILLS, startsOnLimit = false) => {
    if (!this.now.projects.some((project) => project.id === projectId)) return;
    this.change({ projectPages: ProjectPageList.withOpened(this.now.projectPages, { projectId, tab, startsOnLimit }) });
  };

  // The tab you pick on the project's page that the panel shows.
  readonly showProjectTab = (tab: ProjectTab) => {
    this.change({ projectPages: ProjectPageList.onTab(this.now.projectPages, tab) });
  };

  // Goes back from the project's page that the panel shows, to what it opened over, as you left it.
  readonly closeProject = () => {
    this.change({ projectPages: ProjectPageList.withoutLast(this.now.projectPages) });
  };

  // The tabs in the order you dragged them into (ids). A tab that isn't in it, such as
  // one in another list, keeps its place after the others.
  readonly reorderTabs = (ids: number[]) => {
    this.change({ tabs: TabList.inOrder(this.now.tabs, ids) });
  };

  // Whether you've read the tab's latest answer, as its status indicator marks it unread
  // again.
  readonly setRead = (id: number, read: boolean) => {
    this.change({ tabs: this.now.tabs.map((tab) => (tab.id === id ? { ...tab, unseen: !read } : tab)) });
  };

  // A name you gave the tab, in the sidebar or with /rename, which messages then leave
  // alone.
  readonly renameTab = (id: number, name: string) => {
    const title = ItemName.from(name);
    if (!title) return;
    this.change({ tabs: this.now.tabs.map((tab) => (tab.id === id ? { ...tab, title, renamed: true } : tab)) });
  };

  // What you say to Claude in a tab, as its chat reports it: a tab you haven't renamed
  // takes each message you send in it as its name. A message of only files leaves the
  // name as it was.
  readonly updateAfterMessage = (id: number, text: string) => {
    const { tabs } = this.now;
    const title = ItemName.from(text);
    this.change({
      tabs: title ? tabs.map((tab) => (tab.id === id && !tab.renamed ? { ...tab, title } : tab)) : tabs,
      tasks: this.tasksAfter(TaskProgress.MESSAGE_SENT, id),
    });
  };

  // The tab goes, with its chat, and the task it works on keeps its status, marked as
  // having had its session deleted (see DeletedSessions). Deleting the tab you're in takes
  // you to the one below it in its list, or above it when it was last, or else to the first
  // tab there is; deleting the only tab opens a new one in its place, so there's always a
  // chat to type into.
  readonly deleteTab = (id: number) => {
    this.store.deleteChat(id);
    const { tabs, selectedId } = this.now;
    const gone = tabs.find((tab) => tab.id === id);
    if (gone) this.removeWorktreesOf([gone], tabs);
    const tasks = DeletedSessions.marked(this.now.tasks, gone ? [gone] : []);
    const rest = tabs.filter((tab) => tab.id !== id);
    if (rest.length === 0) {
      const tab = this.items.newTab(gone?.projectId);
      this.change({ tasks, tabs: [tab], selectedId: tab.id });
      return;
    }
    if (id !== selectedId) {
      this.change({ tasks, tabs: rest });
      return;
    }
    this.change({ tasks, tabs: rest, selectedId: TabList.tabInPlaceOf(tabs, id, rest).id });
  };

  // A project from the New project dialog ({ name, path, hostId, maxConcurrentSessions }),
  // with the limit on its concurrent sessions, if it has one, on the local machine,
  // or on the host with the ID hostId, open, with one new tab in it. Its page opens, as the user
  // picked in a design review, on Skills, where you turn off what Claude isn't to have there.
  readonly addProject = (given: NewProject) => {
    const project = this.items.newProject(given);
    this.change({
      projects: [...this.now.projects, project],
      tabs: [...this.now.tabs, this.items.newTab(project.id)],
      projectPages: ProjectPageList.withOpened(this.now.projectPages, { projectId: project.id, tab: ProjectPageTabs.SKILLS }),
    });
  };

  // New session on the page of the project with the ID projectId: the tab the project started
  // with, while it's the only one there and you haven't used it, or else a new one, as the
  // sidebar's + adds.
  readonly startSessionIn = (projectId: number) => {
    const [first, ...others] = this.now.tabs.filter((tab) => tab.projectId === projectId);
    const isUnused = first && others.length === 0 && !first.renamed && first.taskId === undefined && !this.hasConversation(first);
    if (isUnused) this.selectTab(first.id);
    else this.addTab(projectId);
  };

  // Turns the skill, MCP server or plugin with the ID id (see CustomizationIds) on or off in the
  // project with the ID projectId. Its copy there is written, or goes (see FloqixFolders), and
  // Claude has it, or no longer does, in the sessions there from your next message on.
  readonly turnCustomization = (projectId: number, id: string, on: boolean) => {
    this.change({
      projects: this.now.projects.map((project) =>
        project.id === projectId ? { ...project, customizationsOff: new ProjectSwitches(project.customizationsOff).turned(id, on).customizationsOff() } : project,
      ),
    });
  };

  // A host from New project's Add a container ({ name, address, reach }), or a Linux host
  // from its Add a host ({ name, address, reach, linux }), given back with its ID, for New
  // project to pick it. One the app has already stays the one it was, with its projects, and
  // takes how the app reaches it now: a container, such as the local machine's when Add a
  // container starts it again, or a Linux host, as when Add a host sets it up again.
  readonly addHost = (given: NewHost): Host => {
    const { hosts } = this.now;
    const known = HostList.known(hosts, given);
    const host = this.items.hostFrom(given, known);
    this.change({ hosts: known ? hosts.map((each) => (each === known ? host : each)) : [...hosts, host] });
    return host;
  };

  // The host with the ID id, once Reconnect has found it, as given ({ address, reach, linux }):
  // the app reaches it that way from now on, and it keeps its projects.
  readonly reconnectHost = (id: number, given: HostAddress) => {
    this.change({ hosts: this.now.hosts.map((host) => (host.id === id ? HostList.reconnected(host, given) : host)) });
  };

  // The project's tabs fold away in the sidebar, or come back.
  readonly toggleProject = (id: number) => {
    this.change({
      projects: this.now.projects.map((project) => (project.id === id ? { ...project, open: !project.open } : project)),
    });
  };

  readonly renameProject = (id: number, name: string) => {
    const title = ItemName.from(name);
    if (!title) return;
    this.change({
      projects: this.now.projects.map((project) => (project.id === id ? { ...project, name: title } : project)),
    });
  };

  // What you save in the settings of the project with the ID id: its name, the folder its
  // sessions start in (path), and the most of its sessions that may run at the same time
  // (maxConcurrentSessions), or undefined for any number. The limit applies at once: those in
  // line run while there's room for them, and none that runs is stopped (see
  // ConcurrencyLimit). A new folder is for the sessions made from now on, as the user picked,
  // and for those that have no conversation yet: the others keep working in the folder they
  // had, unless it isn't there any more (folderGone), as when you've moved it.
  readonly saveProjectSettings = (id: number, { name, path, maxConcurrentSessions, folderGone }: ProjectFolderSettings) => {
    const title = ItemName.from(name);
    const before = this.now.projects.find((project) => project.id === id);
    if (!before) return;
    this.change({
      projects: this.now.projects.map((project) =>
        project === before ? { ...project, name: title || project.name, path, maxConcurrentSessions } : project,
      ),
      tabs: path === before.path ? this.now.tabs : TabList.withProjectFolderKept(this.now.tabs, id, this.hasConversation, folderGone ? undefined : before.path),
    });
  };

  // The sessions in a project can no longer read those in another, as you take back what you
  // allowed (access), one of projectAccess. Claude can't from its next try.
  readonly revokeAccess = (access: ProjectAccess) => {
    this.change({ projectAccess: this.now.projectAccess.filter((each) => each !== access) });
  };

  // The project goes, with its tabs and their chats, and its forks' worktrees; its folder
  // stays.
  readonly deleteProject = (id: number) => {
    // The chats go first, as a claude still at work in a worktree can keep it from going.
    const changes = this.deleteProjects([id]);
    this.removeWorktreesOf(
      this.now.tabs.filter((tab) => tab.projectId === id),
      this.now.tabs,
    );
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
      tasks: this.tasksAfter(asking ? TaskProgress.ASKING : TaskProgress.WORKING, id),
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
    const failed = Boolean(tabs.find((tab) => tab.id === id)?.failed);
    this.change({
      tabs: tabs.map((tab) => {
        if (tab.id !== id) return tab;
        const waiting = tab.waiting?.answered === working ? tab.waiting : undefined;
        return working
          ? { ...tab, working, waiting, lastMessageAt: at }
          : { ...tab, working, waiting, answeredAt: at, unseen: id !== openTabId };
      }),
      tasks: this.tasksAfter(Sessions.workEvent(working, failed), id),
    });
  };

  // Whether a command or subagent that Claude started in a tab works on in the background of
  // its answer, as its chat reports it, whether that answer was an error or not.
  readonly updateBackgroundWork = (id: number, hasBackgroundWork: boolean) => {
    const { tabs } = this.now;
    if (!tabs.some((tab) => tab.id === id && Boolean(tab.hasBackgroundWork) !== hasBackgroundWork)) return;
    this.change({ tabs: tabs.map((tab) => (tab.id === id ? { ...tab, hasBackgroundWork } : tab)) });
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

  // The sessions with changes made, unless none of them changes anything. Coming into a
  // tab's chat marks it read, however you came (see above), in the same change, so its row
  // is never drawn unread while you're in it. The tabs are saved when they, the projects,
  // the hosts, the tasks, the one you're writing, what you've let projects' sessions read or
  // the tab selected changed, and what the panel shows and the Settings page's tab when they
  // changed. A chat or a page that opens (page) closes the projects' pages that are open, unless
  // changes has them too.
  private change(changes: Partial<SessionsNow>) {
    const before = this.now;
    const projectPages = changes.page === undefined || before.projectPages.length === 0 ? before.projectPages : [];
    const now = { ...before, projectPages, ...changes };
    const openTabId = Sessions.openTabIdOf(now);
    if (openTabId !== undefined && openTabId !== Sessions.openTabIdOf(before)) now.tabs = TabList.withRead(now.tabs, openTabId);
    const openTaskId = Sessions.openTaskIdOf(now);
    const openHostId = Sessions.openHostIdOf(now);
    const toSave =
      now.tabs !== before.tabs ||
      now.selectedId !== before.selectedId ||
      now.projects !== before.projects ||
      now.hosts !== before.hosts ||
      now.tasks !== before.tasks ||
      now.taskDraft !== before.taskDraft ||
      now.projectAccess !== before.projectAccess;
    const pageChanged = now.page !== before.page || openTaskId !== Sessions.openTaskIdOf(before) || openHostId !== Sessions.openHostIdOf(before);
    const projectPagesChanged = now.projectPages !== before.projectPages;
    if (!toSave && !pageChanged && !projectPagesChanged && now.settingsTab === before.settingsTab) return;
    this.now = now;
    if (toSave) this.save();
    if (pageChanged) KeptPage.keepPage(now.page, openTaskId, openHostId);
    if (projectPagesChanged) KeptPage.keepProjectPages(now.projectPages);
    if (now.settingsTab !== before.settingsTab) KeptPage.keepSettingsTab(now.settingsTab);
    this.changes.notify();
  }

  private save() {
    const { tabs, selectedId, projects, hosts, tasks, taskDraft, projectAccess } = this.now;
    const { nextId, nextProjectId, nextHostId, nextTaskId } = this.items.upcomingIds();
    this.store.saveTabs({ tabs, selectedId, nextId, projects, nextProjectId, hosts, nextHostId, tasks, nextTaskId, taskDraft, projectAccess });
  }

  // The draft that follows the one you've created or discarded: empty, but for the project
  // you last picked, which it keeps.
  private nextTaskDraft(): TaskDraft {
    return { ...OpeningSessions.EMPTY_DRAFT, projectId: this.now.taskDraft.projectId };
  }

  // Which sessions of a tab's project may run now (see ConcurrencyLimit). In no project, a
  // session always may.
  private concurrencyLimitOf(tab: Tab) {
    const project = this.projectOf(tab);
    const tabs = project ? this.now.tabs.filter((each) => each.projectId === project.id) : [tab];
    return new ConcurrencyLimit(tabs, project?.maxConcurrentSessions);
  }

  // Removes the worktrees of the forks among gone, the tabs being deleted, of tabs, each on
  // the machine it runs on, but those another tab still works in (see ForkWorktrees).
  private removeWorktreesOf(gone: Tab[], tabs: Tab[]) {
    for (const tab of ForkWorktrees.unusedOf(gone, tabs)) ForkWorktrees.removeOf(tab, this.hostIdOf(tab));
  }

  // What it is for a tab's task that Claude starts working in the tab (working), or is done
  // there, while its latest answer there is an error (failed) or isn't.
  private static workEvent(working: boolean, failed: boolean) {
    if (working) return failed ? TaskProgress.WORKING_AGAIN : TaskProgress.WORKING;
    return failed ? TaskProgress.FAILED : TaskProgress.DONE;
  }

  // The tasks, once event has happened in the tab whose ID is id (see TaskProgress).
  private tasksAfter(event: TaskEvent, id: number) {
    const { tabs, tasks } = this.now;
    return TaskProgress.after(event, tabs.filter((tab) => tab.id === id), tasks);
  }

  // Deletes the chats of the tabs in the projects with the IDs ids, and gives back the
  // changes that take the projects and their tabs out of the sessions, with their pages, and what
  // you've let their sessions read, or others read of them, and leave the projects' tasks, and the
  // one you're writing, in no project, for the caller to make. When the tab you're in goes with
  // them, the first tab left is selected, or a new one when none is.
  private deleteProjects(ids: number[]): Partial<SessionsNow> {
    if (ids.length === 0) return {};
    const { tabs, selectedId, projects, taskDraft } = this.now;
    const inThem = (tab: Tab) => tab.projectId !== undefined && ids.includes(tab.projectId);
    const gone = tabs.filter(inThem);
    const rest = tabs.filter((tab) => !inThem(tab));
    for (const tab of gone) this.store.deleteChat(tab.id);
    const left = projects.filter((project) => !ids.includes(project.id));
    const kept = {
      projects: left,
      projectPages: ProjectPageList.withoutProjects(this.now.projectPages, ids),
      projectAccess: ProjectAccessList.among(this.now.projectAccess, left),
      tasks: ProjectList.tasksWithout(DeletedSessions.marked(this.now.tasks, gone), ids),
      taskDraft: ProjectList.tasksWithout([taskDraft], ids)[0],
    };
    if (rest.length === 0) {
      const tab = this.items.newTab();
      return { ...kept, tabs: [tab], selectedId: tab.id };
    }
    return { ...kept, tabs: rest, selectedId: gone.some((tab) => tab.id === selectedId) ? rest[0].id : selectedId };
  }

  // The tab whose chat you're in, in now (see openTabId).
  private static openTabIdOf({ page, projectPages, selectedId }: SessionsNow) {
    return page === PanelPages.CHAT && projectPages.length === 0 ? selectedId : undefined;
  }

  // The task whose page is open, in now (see openTaskId).
  private static openTaskIdOf(now: SessionsNow) {
    return now.page === PanelPages.TASK ? now.openTaskId : undefined;
  }

  // The host whose page is open in now, or undefined, as once you've removed it, which goes back to
  // the table (see openHostId).
  private static openHostIdOf({ page, openHostId, hosts }: SessionsNow) {
    const isThere = openHostId === LocalMachine.ID || hosts.some((host) => host.id === openHostId);
    return page === PanelPages.HOSTS && isThere ? openHostId : undefined;
  }
}
