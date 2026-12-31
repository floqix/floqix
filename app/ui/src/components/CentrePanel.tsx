import { Activity, Profiler, useState, type ReactNode } from 'react';
import { ClaudeInput } from '@/components/claude-input/ClaudeInput';
import type { ForkResult } from '@/lib/interfaces/ForkResult';
import { CrashPanel, ErrorBoundary } from '@/components/common/error-boundary/ErrorBoundary';
import { HostsPage } from '@/components/hosts-page/HostsPage';
import { PerformanceMonitor } from '@/components/performance-monitor/PerformanceMonitor';
import { NewTaskPage } from '@/components/NewTaskPage';
import { ProjectPage } from '@/components/project-page/ProjectPage';
import { ProjectsPage } from '@/components/projects-page/ProjectsPage';
import { DEFAULT_WIDTH as SIDEBAR_WIDTH } from '@/components/sidebar/Sidebar';
import type { Sessions } from '@/components/sidebar/services/sessions/sessions';
import type { SettingsTab } from '@/lib/settings-tabs/settingsTab';
import { SettingsPage } from '@/components/settings-page/SettingsPage';
import { SkillsPage } from '@/components/skills-page/SkillsPage';
import { TaskPage } from '@/components/task-page/TaskPage';
import { TasksPage } from '@/components/tasks-page/TasksPage';
import type { Chat, Host, HostAddress, MessagePicks, PermissionRequest, Project, ProjectFolderSettings, SavedSessions, Tab, Task, TaskDraft } from '@/lib/bridge';
import type { CentreHomeStyle } from '@/lib/interfaces/CentreHomeStyle';
import type { OpenProjectPage } from '@/lib/interfaces/OpenProjectPage';
import type { TaskContents } from '@/lib/interfaces/TaskContents';
import { TaskFields } from '@/lib/taskFields';
import type { PanelPage } from '@/lib/panel-pages/panelPage';
import { PanelPages } from '@/lib/panel-pages/panelPages';
import { ProjectPageTabs } from '@/lib/project-tabs/projectPageTabs';
import type { ProjectTab } from '@/lib/project-tabs/projectTab';
import { PagePerformance } from '@/services/page-performance/pagePerformance';
import { SessionStore } from '@/services/session-store/sessionStore';

// The middle of the panel with the sidebar at its default width and no side panel
// open: half-way between the sidebar's edge there and the panel's right edge, 8px in
// from the window's (its mr-2). What the panel shows stays centred there in the window,
// whatever the panels beside it do (see centre-column, in src/styles/centreColumn.css).
const CENTRE_HOME: CentreHomeStyle = {
  '--centre-home': `calc((${SIDEBAR_WIDTH}px + 100vw - 8px) / 2)`,
};

// The panel beside the sidebar: the chat of the tab you're in (openTabId), or, in its
// place, the page the sidebar opened (page), the Skills page (SkillsPage), which says how the
// copies of what you've added are in each project (projects, on hosts), the Hosts page
// (HostsPage), which lists the hosts (hosts), opens one's page in its place (openHostId, through
// onOpenHost, and onOpenHosts to go back), reconnects one through onReconnectHost and removes
// one through onRemoveHost, the Projects page (ProjectsPage), which lists the projects
// (projects), starts a session in one (onAddTab), and renames it, opens its page or deletes it
// (onRenameProject, onOpenProject and onDeleteProject), the Performance page
// (PerformanceMonitor), the Settings page (SettingsPage), on its tab (settingsTab), which
// picking another changes through onOpenSettings, or the Tasks page (TasksPage), which lists
// the tasks (tasks) and opens two more in its place: a task's page (TaskPage, openTask), and
// the page New task opens to write one on (NewTaskPage), with what's written so far
// (taskDraft). Tasks, on either, goes back to it (onOpenTasks). They report what you do to the
// tasks, by their IDs, and to the draft through onNewTask and the props after it, show the
// projects a task can be for (projects), and find the session that works on a task, if one
// does, with sessionOf. A task's row on the Tasks page and the task's own page each have a
// button that opens the chat of that session, through onOpenTab.
//
// A project's page (ProjectPage) opens over any of these, another project's page too, one for
// each of projectPages, the last on top. What it covers (pageUnder) is kept as you left it, for
// its way back, named by backFrom, to go back to (onCloseProject). The page shows one of its tabs
// (onShowProjectTab), starts a session in the project (onStartSessionIn), turns what you've added
// on or off there (onTurnCustomization), and saves its settings (onSaveProjectSettings).
//
// Every tab in tabs has its own chat (ClaudeInput), which stays open, hidden, while another
// shows, so a reply that comes for it is there when you go back. Each picks up its
// conversation where it was saved (restored), works in its tab's folder (folderOf) on its
// host (hostOf), asks Claude to pick up its tab's task when it's at To do (taskPromptOf,
// with taskImagesOf), saves its conversation as it changes, and reports on its tab, by the
// tab's ID, through onTabTaskPromptSent and the props after it. In a project (projectOf)
// with a limit on its concurrent sessions, it asks whether its session may run before
// Claude works on anything (onTabRunOrWait), says where the session is in line while it
// waits its turn (positionInLineOf) and when nothing of it waits any more (onTabLeaveLine,
// onTabStoppedWaiting), and can open the project's page on the limit, to change it
// (onOpenProject). A chat's + menu can open that page on the project's skills, or the
// Skills page (onOpenSkills; see AddMenu), and its usage-limit indicator Settings' Usage
// tab (onOpenUsage; see UsageLimitIndicator). A crash in a chat or a page takes only its
// own place (see ErrorBoundary), and React's Profilers time each one for the Performance
// page (see recordRender). Over them all, at the top of the panel, is what the page puts
// there (banner), such as the banner that says a newer version of the app is out (see
// UpdateBanner), which moves them down while it shows.
//
// Its look: 8px in from the title bar above it and the window's right and bottom edges,
// 12px corners, in the background colour, with no edge, so nothing separates it from the
// sidebar. What it shows sits in a column (centre-column) that stays where it is in the
// window, centred on CENTRE_HOME, as the panels beside it change.
interface CentrePanelProps {
  tabs: Tab[];
  openTabId?: number;
  page: PanelPage;
  pageUnder: PanelPage;
  projectPages: OpenProjectPage[];
  backFrom: Sessions['backFrom'];
  onOpenProject: (projectId: number, tab?: ProjectTab, startsOnLimit?: boolean) => void;
  onShowProjectTab: (tab: ProjectTab) => void;
  onCloseProject: () => void;
  onStartSessionIn: (projectId: number) => void;
  onTurnCustomization: (projectId: number, id: string, on: boolean) => void;
  settingsTab: SettingsTab;
  tasks: Task[];
  openTask?: Task;
  taskDraft: TaskDraft;
  projects: Project[];
  hosts: Host[];
  sessionOf: Sessions['sessionOf'];
  onNewTask: () => void;
  onChangeTaskDraft: (changes: Partial<TaskDraft>) => void;
  onDiscardTaskDraft: () => void;
  onCreateTask: () => void;
  onCreateAndStartTask: () => void;
  onCreateTaskNamed: (name: string) => void;
  onOpenTask: (id: number) => void;
  onChangeTasks: (ids: number[], changes: Partial<TaskContents>) => void;
  onMoveTask: (id: number, overId: number) => void;
  onDeleteTasks: (ids: number[]) => void;
  onOpenTasks: () => void;
  onOpenTab: (id: number) => void;
  openHostId?: number;
  onOpenHost: (id: number) => void;
  onOpenHosts: () => void;
  onReconnectHost: (id: number, host: HostAddress) => void;
  onRemoveHost: (id: number) => void;
  onAddTab: (projectId: number) => void;
  onRenameProject: (id: number, name: string) => void;
  onDeleteProject: (id: number) => void;
  restored?: SavedSessions['chats'];
  folderOf: Sessions['folderOf'];
  projectOf: Sessions['projectOf'];
  hostOf: Sessions['hostOf'];
  positionInLineOf: Sessions['positionInLineOf'];
  onTabRunOrWait: (id: number, answered: boolean) => boolean;
  onTabLeaveLine: (id: number) => void;
  onTabStoppedWaiting: (id: number) => void;
  onSaveProjectSettings: (id: number, settings: ProjectFolderSettings) => void;
  taskPromptOf: Sessions['taskPromptOf'];
  taskImagesOf: Sessions['taskImagesOf'];
  onTabTaskPromptSent: (id: number) => void;
  onTabMessage: (id: number, text: string) => void;
  onRenameTab: (id: number, name: string) => void;
  onTabWorkingChange: (id: number, working: boolean, at: number) => void;
  onTabBackgroundWorkChange: (id: number, hasBackgroundWork: boolean) => void;
  onTabFailedChange: (id: number, failed: boolean) => void;
  onTabDone: (id: number, failed: boolean) => void;
  onTabPermission: (id: number, request: PermissionRequest) => void;
  onTabAskingChange: (id: number, asking: boolean) => void;
  onForkTab: (id: number, chat: Chat, picks: MessagePicks) => Promise<ForkResult>;
  onOpenSkills: () => void;
  onOpenUsage: () => void;
  onOpenSettings: (tab: SettingsTab) => void;
  banner?: ReactNode;
}

export function CentrePanel({
  tabs,
  openTabId,
  page,
  pageUnder,
  projectPages,
  backFrom,
  onOpenProject,
  onShowProjectTab,
  onCloseProject,
  onStartSessionIn,
  onTurnCustomization,
  settingsTab,
  tasks,
  openTask,
  taskDraft,
  projects,
  hosts,
  sessionOf,
  onNewTask,
  onChangeTaskDraft,
  onDiscardTaskDraft,
  onCreateTask,
  onCreateAndStartTask,
  onCreateTaskNamed,
  onOpenTask,
  onChangeTasks,
  onMoveTask,
  onDeleteTasks,
  onOpenTasks,
  onOpenTab,
  openHostId,
  onOpenHost,
  onOpenHosts,
  onReconnectHost,
  onRemoveHost,
  onAddTab,
  onRenameProject,
  onDeleteProject,
  restored,
  folderOf,
  projectOf,
  hostOf,
  positionInLineOf,
  onTabRunOrWait,
  onTabLeaveLine,
  onTabStoppedWaiting,
  onSaveProjectSettings,
  taskPromptOf,
  taskImagesOf,
  onTabTaskPromptSent,
  onTabMessage,
  onRenameTab,
  onTabWorkingChange,
  onTabBackgroundWorkChange,
  onTabFailedChange,
  onTabDone,
  onTabPermission,
  onTabAskingChange,
  onForkTab,
  onOpenSkills,
  onOpenUsage,
  onOpenSettings,
  banner,
}: CentrePanelProps) {
  const { recordRender } = PagePerformance.usePagePerformance();
  // Where each chat saves its conversation (see SessionStore).
  const sessionStore = SessionStore.useSessionStore();
  // Whether the Tasks page, or a page it opens in its place, has been open yet.
  const onTasks = page.onTasks();
  const [tasksOpened, setTasksOpened] = useState(onTasks);
  if (onTasks && !tasksOpened) setTasksOpened(true);
  // Whether the Projects page has.
  const [projectsOpened, setProjectsOpened] = useState(page === PanelPages.PROJECTS);
  if (page === PanelPages.PROJECTS && !projectsOpened) setProjectsOpened(true);

  return (
    <main style={CENTRE_HOME} className="my-2 mr-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
      {banner}
      {/* What the panel shows takes the room the banner leaves. */}
      <div className="min-h-0 flex-1">
        {tabs.map((tab) => {
          const project = projectOf(tab);
          return (
            <ErrorBoundary
              key={tab.id}
              fallback={(tryAgain, error) => tab.id === openTabId && <CrashPanel onTryAgain={tryAgain} error={error} />}
            >
              <Profiler id={`chat:${tab.id}`} onRender={recordRender}>
                <ClaudeInput
                  tabId={tab.id}
                  active={tab.id === openTabId}
                  cwd={folderOf(tab)}
                  project={project}
                  host={hostOf(tab)}
                  formerFolders={tab.formerFolders}
                  restored={restored?.[tab.id]}
                  waiting={positionInLineOf(tab)}
                  onRunOrWait={(answered) => onTabRunOrWait(tab.id, answered)}
                  onLeaveLine={() => onTabLeaveLine(tab.id)}
                  onStoppedWaiting={() => onTabStoppedWaiting(tab.id)}
                  onChangeLimit={() => project && onOpenProject(project.id, ProjectPageTabs.SETTINGS, true)}
                  taskPrompt={taskPromptOf(tab)}
                  taskImages={taskImagesOf(tab)}
                  onTaskPromptSent={() => onTabTaskPromptSent(tab.id)}
                  onMessage={(text) => onTabMessage(tab.id, text)}
                  onRename={(name) => onRenameTab(tab.id, name)}
                  onWorkingChange={(working, at) => onTabWorkingChange(tab.id, working, at)}
                  onBackgroundWorkChange={(hasBackgroundWork) => onTabBackgroundWorkChange(tab.id, hasBackgroundWork)}
                  onFailedChange={(failed) => onTabFailedChange(tab.id, failed)}
                  onDone={(failed) => onTabDone(tab.id, failed)}
                  onPermission={(request) => onTabPermission(tab.id, request)}
                  onAskingChange={(asking) => onTabAskingChange(tab.id, asking)}
                  onConversationChange={(chat) => sessionStore.saveChat(tab.id, chat)}
                  onFork={(chat, picks) => onForkTab(tab.id, chat, picks)}
                  onOpenProjectSkills={project && (() => onOpenProject(project.id, ProjectPageTabs.SKILLS))}
                  onOpenSkills={onOpenSkills}
                  onOpenUsage={onOpenUsage}
                />
              </Profiler>
            </ErrorBoundary>
          );
        })}
        {/* A page stays under a project's page that opens over it, hidden, as you left it. */}
        {pageUnder === PanelPages.SKILLS && (
          <Activity mode={page === PanelPages.SKILLS ? 'visible' : 'hidden'}>
            <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} />}>
              <Profiler id="skills" onRender={recordRender}>
                <SkillsPage projects={projects} hosts={hosts} />
              </Profiler>
            </ErrorBoundary>
          </Activity>
        )}
        {pageUnder === PanelPages.PERFORMANCE && (
          <Activity mode={page === PanelPages.PERFORMANCE ? 'visible' : 'hidden'}>
            <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} />}>
              <Profiler id="performance" onRender={recordRender}>
                <PerformanceMonitor tabs={tabs} />
              </Profiler>
            </ErrorBoundary>
          </Activity>
        )}
        {pageUnder === PanelPages.SETTINGS && (
          <Activity mode={page === PanelPages.SETTINGS ? 'visible' : 'hidden'}>
            <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} />}>
              <Profiler id="settings" onRender={recordRender}>
                <SettingsPage tab={settingsTab} onOpenTab={onOpenSettings} />
              </Profiler>
            </ErrorBoundary>
          </Activity>
        )}
        {pageUnder === PanelPages.HOSTS && (
          <Activity mode={page === PanelPages.HOSTS ? 'visible' : 'hidden'}>
            <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} />}>
              <Profiler id="hosts" onRender={recordRender}>
                <HostsPage
                  hosts={hosts}
                  projects={projects}
                  tabs={tabs}
                  openHostId={openHostId ?? undefined}
                  onOpenHost={onOpenHost}
                  onOpenHosts={onOpenHosts}
                  onReconnectHost={onReconnectHost}
                  onRemoveHost={onRemoveHost}
                />
              </Profiler>
            </ErrorBoundary>
          </Activity>
        )}
        {/* Once the Tasks page has been open, React keeps it but shows none of it while a
            chat or another page shows in its place, so coming back finds it as you left it,
            sorted, grouped, filtered, searched and scrolled. */}
        {tasksOpened && (
          <Activity mode={page === PanelPages.TASKS ? 'visible' : 'hidden'}>
            <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} />}>
              <Profiler id="tasks" onRender={recordRender}>
                <TasksPage
                  tasks={tasks}
                  projects={projects}
                  sessionOf={sessionOf}
                  positionInLineOf={positionInLineOf}
                  onNewTask={onNewTask}
                  onCreateTask={onCreateTaskNamed}
                  onOpenTask={onOpenTask}
                  onOpenSession={onOpenTab}
                  onChangeTasks={onChangeTasks}
                  onMoveTask={onMoveTask}
                  onDeleteTasks={onDeleteTasks}
                />
              </Profiler>
            </ErrorBoundary>
          </Activity>
        )}
        {/* The Projects page is kept in the same way. */}
        {projectsOpened && (
          <Activity mode={page === PanelPages.PROJECTS ? 'visible' : 'hidden'}>
            <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} />}>
              <Profiler id="projects" onRender={recordRender}>
                <ProjectsPage
                  projects={projects}
                  hosts={hosts}
                  tabs={tabs}
                  onNewSession={onAddTab}
                  onRenameProject={onRenameProject}
                  onOpenProjectSettings={onOpenProject}
                  onDeleteProject={onDeleteProject}
                />
              </Profiler>
            </ErrorBoundary>
          </Activity>
        )}
        {pageUnder === PanelPages.NEW_TASK && (
          <Activity mode={page === PanelPages.NEW_TASK ? 'visible' : 'hidden'}>
            <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} />}>
              <Profiler id="new-task" onRender={recordRender}>
                <NewTaskPage
                  draft={taskDraft}
                  projects={projects}
                  onChange={onChangeTaskDraft}
                  onCreate={onCreateTask}
                  onCreateAndStart={onCreateAndStartTask}
                  onCancel={onDiscardTaskDraft}
                  onBack={onOpenTasks}
                />
              </Profiler>
            </ErrorBoundary>
          </Activity>
        )}
        {/* Made afresh for each task, as it keeps what you type (see TaskText). */}
        {pageUnder === PanelPages.TASK && openTask && (
          <Activity key={openTask.id} mode={page === PanelPages.TASK ? 'visible' : 'hidden'}>
            <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} />}>
              <Profiler id="task" onRender={recordRender}>
                <TaskPage
                  task={openTask}
                  session={sessionOf(openTask)}
                  author={tabs.find((tab) => tab.id === TaskFields.claudesPart(openTask)?.author.tabId)}
                  projects={projects}
                  onChange={(changes) => onChangeTasks([openTask.id], changes)}
                  onOpenSession={onOpenTab}
                  onBack={onOpenTasks}
                />
              </Profiler>
            </ErrorBoundary>
          </Activity>
        )}
        {projectPages.map((opened) => {
          const project = projects.find(({ id }) => id === opened.projectId);
          if (!project) return null;
          return (
            <Activity key={project.id} mode={opened === projectPages.at(-1) ? 'visible' : 'hidden'}>
              <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} />}>
                <Profiler id="project" onRender={recordRender}>
                  <ProjectPage
                    project={project}
                    host={hosts.find(({ id }) => id === project.hostId)}
                    tab={opened.tab}
                    startsOnLimit={opened.startsOnLimit === true}
                    back={backFrom(opened)}
                    onTabChange={onShowProjectTab}
                    onNewSession={() => onStartSessionIn(project.id)}
                    onTurn={(id, on) => onTurnCustomization(project.id, id, on)}
                    onSaveSettings={(settings) => onSaveProjectSettings(project.id, settings)}
                    onOpenSkills={onOpenSkills}
                    onBack={onCloseProject}
                  />
                </Profiler>
              </ErrorBoundary>
            </Activity>
          );
        })}
      </div>
    </main>
  );
}
