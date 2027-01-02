// The sessions the app opens with, from those it last closed with, as they were saved: each
// checked to be what it should, as what's saved could be from an older version of the app.
import type { Host, Project, ProjectAccess, SavedSessions, SavedTab, SavedTask, Tab, Task, TaskDraft, TaskImage } from '@/lib/bridge';
import type { OpenTabs } from '@/lib/interfaces/OpenTabs';
import { RestoredChats } from '@/lib/restoredChats';
import { ClaudeConversation } from './claudeConversation';
import { ProjectAccessList } from './projectAccessList';
import { TaskProgress } from './task-progress/taskProgress';

export class OpeningSessions {
  // The app's first start opens one tab, so there's a chat to type into right away.
  private static readonly FIRST_TAB: SavedTab = { id: 1, title: 'Session 1' };

  // The task you're writing before you've written any of it, or picked a project.
  static readonly EMPTY_DRAFT: TaskDraft = { name: '', description: '' };

  // The tabs, projects, hosts and tasks the app opens with: the ones it had when it last
  // closed (saved; see SessionStore), with the tab that was selected, or else one new tab
  // and no projects, hosts or tasks. nextId, nextProjectId, nextHostId and nextTaskId are
  // the IDs the next new tab, project, host and task get. A tab whose conversation
  // reopens ending in an error starts marked failed, so its alert is there from the start
  // rather than popping in, as does one the app was closed on while Claude was at work
  // (cutShort, see RestoredChats.opened), which also starts unread, as the note saying so
  // is new. One that Claude is still at work in, as when the page reloads, starts as working,
  // unless it's failed (see WorkReport), so that it counts against its project's limit from the
  // start. A tab whose session waited its turn is in line still, as it was, unless it was
  // cut short, as an answer of yours that waits goes with what Claude asked. One that has no
  // conversation yet works in its project's folder, though version 1.9.0 had it keep the one
  // the project had before (projectFolder; see Sessions.saveProjectSettings). Tabs saved
  // before tabs kept unseen were unread while an answer had come since you last left them
  // (seenAt). One still named as new tabs once were, such as Tab 3, is named as they are
  // now, Session 3. A project on a host that's gone is gone too, and a tab or a task in a
  // project that's gone is in none, as is the task you're writing (taskDraft), which is
  // empty when none was saved. A task with neither a name nor a description is gone, as New
  // task used to create one before you'd written any of it.
  // One saved before tasks had a status, a priority and a time they were created has
  // neither a status nor a priority, and was created now. One at To do that no tab works
  // on, from before that had Claude pick it up, has no status either, so Claude doesn't
  // start on it as the app opens, unless its session was deleted, which leaves it at To do
  // (see DeletedSessions). A task whose tab was cut short is left as an error in
  // the tab leaves it (see TaskProgress). What you've let the sessions in a project read
  // (projectAccess) is gone with either project.
  static from(saved?: SavedSessions): OpenTabs {
    const hosts = (saved?.hosts ?? []).filter(OpeningSessions.isHost);
    const hostIds = new Set(hosts.map((host) => host.id));
    const projects = (saved?.projects ?? []).filter(
      (project) => OpeningSessions.isProject(project) && (project.hostId === undefined || hostIds.has(project.hostId)),
    );
    const projectIds = new Set(projects.map((project) => project.id));
    const tabs = (saved?.tabs?.length ? saved.tabs : [OpeningSessions.FIRST_TAB]).map(({ seenAt, projectId, ...tab }): Tab => {
      const chat = saved?.chats?.[tab.id];
      const failed = RestoredChats.messagesOf(chat).at(-1)?.role === 'error';
      return {
        ...tab,
        ...OpeningSessions.projectField(projectIds, projectId),
        title: tab.title === `Tab ${tab.id}` && !tab.renamed ? `Session ${tab.id}` : tab.title,
        failed,
        working: chat?.atWork === true && !failed,
        unseen: Boolean(chat?.cutShort) || (tab.unseen ?? (tab.answeredAt ?? 0) > (seenAt ?? 0)),
        waiting: chat?.cutShort ? undefined : tab.waiting,
        projectFolder: ClaudeConversation.isIn(chat) ? tab.projectFolder : undefined,
      };
    });
    const selectedId = saved && tabs.some((tab) => tab.id === saved.selectedId) ? saved.selectedId : tabs[0].id;
    const now = Date.now();
    const withTab = new Set(tabs.map((tab) => tab.taskId));
    const savedTasks = (saved?.tasks ?? [])
      .filter((task) => OpeningSessions.isTask(task) && `${task.name}${task.description}`.trim())
      .map(
        ({ projectId, ...task }): Task => ({
          ...task,
          ...OpeningSessions.projectField(projectIds, projectId),
          status: task.status === undefined || (task.status === 'todo' && !withTab.has(task.id) && !task.sessionDeleted) ? 'none' : task.status,
          priority: task.priority ?? 'none',
          createdAt: task.createdAt ?? now,
        }),
      );
    const cutShort = tabs.filter((tab) => saved?.chats?.[tab.id]?.cutShort);
    const tasks = TaskProgress.after(TaskProgress.FAILED, cutShort, savedTasks);
    const draft = OpeningSessions.isTaskDraft(saved?.taskDraft) ? saved.taskDraft : OpeningSessions.EMPTY_DRAFT;
    const { projectId: draftProjectId, ...draftFields } = draft;
    const taskDraft = { ...draftFields, ...OpeningSessions.projectField(projectIds, draftProjectId) };
    const nextId = Math.max(saved?.nextId ?? 0, ...tabs.map((tab) => tab.id + 1));
    const nextProjectId = Math.max(saved?.nextProjectId ?? 0, 1, ...projects.map((project) => project.id + 1));
    const nextHostId = Math.max(saved?.nextHostId ?? 0, 1, ...hosts.map((host) => host.id + 1));
    const nextTaskId = Math.max(saved?.nextTaskId ?? 0, 1, ...tasks.map((task) => task.id + 1));
    const projectAccess = ProjectAccessList.among((saved?.projectAccess ?? []).filter(OpeningSessions.isProjectAccess), projects);
    return { tabs, selectedId, nextId, projects, nextProjectId, hosts, nextHostId, tasks, nextTaskId, taskDraft, projectAccess };
  }

  // Whether something saved as a project is one: { id, name, path, open }, with hostId when
  // it's on a host, and customizationsOff once you've turned any of your skills, MCP servers or
  // plugins off in it.
  private static isProject(project: Project) {
    return (
      Number.isSafeInteger(project?.id) &&
      typeof project.name === 'string' &&
      typeof project.path === 'string' &&
      (project.hostId === undefined || Number.isSafeInteger(project.hostId)) &&
      (project.customizationsOff === undefined || (Array.isArray(project.customizationsOff) && project.customizationsOff.every((id) => typeof id === 'string')))
    );
  }

  // Whether something saved as a host is one: { id, name, address }, with reach, with mount for
  // a container with a folder mounted, or for a Linux host, linux: { user, port }.
  private static isHost(host: Host) {
    return (
      Number.isSafeInteger(host?.id) &&
      typeof host.name === 'string' &&
      typeof host.address === 'string' &&
      (host.reach === undefined || typeof host.reach === 'string') &&
      (host.mount === undefined || typeof host.mount === 'string') &&
      (host.linux === undefined || (typeof host.linux?.user === 'string' && Number.isSafeInteger(host.linux?.port)))
    );
  }

  // Whether something saved as a task is one: a task as you write it, with an ID, and with
  // the rest when it was saved after tasks had them (see SavedTask).
  private static isTask(task: SavedTask) {
    return Number.isSafeInteger(task?.id) && OpeningSessions.isTaskDraft(task);
  }

  // Whether something saved as the task you're writing is one: { name, description,
  // projectId }, with images when any were added.
  private static isTaskDraft(draft?: TaskDraft): draft is TaskDraft {
    return (
      typeof draft?.name === 'string' &&
      typeof draft.description === 'string' &&
      (draft.images === undefined || (Array.isArray(draft.images) && draft.images.every(OpeningSessions.isTaskImage))) &&
      (draft.projectId === undefined || Number.isSafeInteger(draft.projectId))
    );
  }

  // Whether something saved as what you've let a project's sessions read is that:
  // { readerId, projectId }, each a project's ID, or left out for the sessions in none.
  private static isProjectAccess(access: ProjectAccess) {
    return typeof access === 'object' && [access.readerId, access.projectId].every((id) => id === undefined || Number.isSafeInteger(id));
  }

  // The project of a tab, a task or the task you're writing, whose project's ID was
  // projectId, as a field to spread into it: that project, when it's still among projectIds,
  // and none, left out, when it isn't, as a project that's gone leaves what was in it in none.
  private static projectField(projectIds: Set<number>, projectId?: number) {
    return projectId !== undefined && projectIds.has(projectId) ? { projectId } : {};
  }

  // Whether something saved as a task's image is one: { name, size, path }.
  private static isTaskImage(image?: TaskImage) {
    return typeof image?.name === 'string' && typeof image.size === 'number' && typeof image.path === 'string';
  }
}
