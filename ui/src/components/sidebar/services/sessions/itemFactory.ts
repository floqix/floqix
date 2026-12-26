// Creates the new tabs, projects, hosts and tasks, each with an ID of its own. IDs aren't
// reused, so a new tab never takes the place of one you deleted.
import type { Host, Project, Tab, Task, TaskDraft } from '@/lib/bridge';
import type { OpenTabs } from '@/lib/interfaces/OpenTabs';
import { IdSource } from '@/lib/idSource';
import { ItemName } from './itemName';

// The IDs the next new tab, project, host and task get.
type UpcomingIds = Pick<OpenTabs, 'nextId' | 'nextProjectId' | 'nextHostId' | 'nextTaskId'>;

export class ItemFactory {
  private readonly tabIdSource: IdSource;
  private readonly projectIdSource: IdSource;
  private readonly hostIdSource: IdSource;
  private readonly taskIdSource: IdSource;

  // The IDs go on from those the app opens with.
  constructor({ nextId, nextProjectId, nextHostId, nextTaskId }: UpcomingIds) {
    this.tabIdSource = new IdSource(nextId);
    this.projectIdSource = new IdSource(nextProjectId);
    this.hostIdSource = new IdSource(nextHostId);
    this.taskIdSource = new IdSource(nextTaskId);
  }

  // A new tab, in the project with the ID projectId or in none (null).
  newTab(projectId: number | null): Tab {
    const id = this.tabIdSource.newId();
    return { id, title: `Session ${id}`, projectId };
  }

  // A new project, open, on the local machine, or on the host with the ID hostId, with the
  // most of its sessions that may run at the same time (maxConcurrentSessions), if it has
  // a limit.
  newProject({ name, path, hostId, maxConcurrentSessions }: Pick<Project, 'name' | 'path' | 'hostId' | 'maxConcurrentSessions'>): Project {
    const project: Project = { id: this.projectIdSource.newId(), name: ItemName.from(name), path, open: true };
    if (hostId !== undefined) project.hostId = hostId;
    if (maxConcurrentSessions !== undefined) project.maxConcurrentSessions = maxConcurrentSessions;
    return project;
  }

  // A host as New project's Add a container or Add a host gives it, with the ID of the one
  // the app has already (known), if it has it, or else a new one.
  hostFrom({ name, address, reach, linux }: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>, known: Host | undefined): Host {
    return {
      id: known?.id ?? this.hostIdSource.newId(),
      name: ItemName.from(name),
      address: address.trim(),
      ...(reach && { reach }),
      ...(linux && { linux: { user: linux.user, port: linux.port } }),
    };
  }

  // A new task as you've written it (draft), without the spaces around its name: with no
  // status or priority, created now.
  newTask(draft: TaskDraft): Task {
    return { ...draft, id: this.taskIdSource.newId(), name: draft.name.trim(), status: 'none', priority: 'none', createdAt: Date.now() };
  }

  // A task that Claude has created (task), which the main process gave the next ID, so that new
  // ones go on after it. When you've created one in the same moment, which has that ID already,
  // it gets the one after, as it's saved with too (see SavedTasks.withNew). When you've just
  // deleted the project it's for, which leaves it out of projects, it's in none.
  taskFromClaude(task: Task, projects: Project[]): Task {
    const hasProject = projects.some((project) => project.id === task.projectId);
    return { ...task, id: this.taskIdSource.newId(task.id), projectId: hasProject ? task.projectId : null };
  }

  // The IDs the next new ones get, to save, so the IDs go on from them when the app opens
  // again.
  upcomingIds(): UpcomingIds {
    return {
      nextId: this.tabIdSource.upcoming(),
      nextProjectId: this.projectIdSource.upcoming(),
      nextHostId: this.hostIdSource.upcoming(),
      nextTaskId: this.taskIdSource.upcoming(),
    };
  }
}
