import { useState, useSyncExternalStore } from 'react';
import type { Project, Tab, Task } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import type { ProjectSet } from './demoScenario';
import { SampleProjects } from './sampleProjects';

// The sessions, projects and tasks of one demo, as the app's Sessions keeps the user's, and
// what's open beside its sidebar: the Projects page, or a session's chat. They change as you try
// the demo, so what you do on the page shows in the sidebar too. What would leave the demo, such
// as opening a project or the Tasks page, is only said (said).
export class DemoSessions {
  private projectList: Project[];
  private tabList: Tab[];
  private taskList: Task[];
  private readonly ids = new IdSource(101);
  // The session whose chat is open, or null while the Projects page is.
  private openTabId: number | null = null;
  private message = '';
  private version = 0;
  private readonly listeners = new Set<() => void>();

  constructor(set: ProjectSet) {
    this.projectList = SampleProjects.PROJECTS.filter((project) => DemoSessions.isIn(set, project));
    const there = (projectId: number | null) => projectId === null || this.projectList.some(({ id }) => id === projectId);
    this.tabList = SampleProjects.TABS.filter((tab) => there(tab.projectId));
    this.taskList = SampleProjects.TASKS.filter((task) => there(task.projectId));
  }

  static useDemoSessions(set: ProjectSet) {
    const [demo] = useState(() => new DemoSessions(set));
    useSyncExternalStore(demo.subscribe, demo.current);
    return demo;
  }

  projects() {
    return this.projectList;
  }

  sessions() {
    return this.tabList;
  }

  sessionsOf(projectId: number | null) {
    return this.tabList.filter((tab) => tab.projectId === projectId);
  }

  openTasksOf(projectId: number) {
    return this.taskList.filter((task) => task.projectId === projectId && task.status !== 'done');
  }

  hostOf({ hostId }: Project) {
    return SampleProjects.HOSTS.find((host) => host.id === hostId);
  }

  openSession() {
    return this.tabList.find((tab) => tab.id === this.openTabId);
  }

  said() {
    return this.message;
  }

  say(message: string) {
    this.changed(message);
  }

  sayOpensProject(name: string) {
    this.say(`Opens ${name}. What it opens is for later.`);
  }

  openPage() {
    this.openTabId = null;
    this.say('');
  }

  // Starts a session in a project, or in none, and opens its chat.
  addTab(projectId: number | null) {
    const id = this.ids.newId();
    this.tabList = [...this.tabList, { id, title: `Session ${id - 74}`, projectId }];
    this.selectTab(id);
  }

  saveProject(id: number, changes: Partial<Project>) {
    this.projectList = this.projectList.map((project) => (project.id === id ? { ...project, ...changes } : project));
    this.changed();
  }

  deleteProject(id: number) {
    this.projectList = this.projectList.filter((project) => project.id !== id);
    this.tabList = this.tabList.filter((tab) => tab.projectId !== id);
    this.taskList = this.taskList.map((task) => (task.projectId === id ? { ...task, projectId: null } : task));
    this.changed();
  }

  // What follows is handed to the app's own sidebar rows, to be called later.

  // Opens a session's chat, which reads its answer, with its project unfolded in the sidebar.
  readonly selectTab = (id: number) => {
    this.openTabId = id;
    this.changeTab(id, { unseen: false });
    const projectId = this.openSession()?.projectId;
    if (projectId != null) this.saveProject(projectId, { open: true });
    this.say('');
  };

  readonly renameTab = (id: number, title: string) => {
    this.changeTab(id, { title });
  };

  readonly deleteTab = (id: number) => {
    this.tabList = this.tabList.filter((tab) => tab.id !== id);
    this.changed();
  };

  readonly setRead = (id: number, read: boolean) => {
    this.changeTab(id, { unseen: !read });
  };

  readonly reorderTabs = (ids: number[]) => {
    const moved = ids.flatMap((id) => this.tabList.filter((tab) => tab.id === id));
    this.tabList = [...this.tabList.filter((tab) => !ids.includes(tab.id)), ...moved];
    this.changed();
  };

  readonly positionInLineOf = ({ waiting, projectId }: Tab): PositionInLine | undefined => {
    if (!waiting) return undefined;
    const limit = this.projectList.find((project) => project.id === projectId)?.maxConcurrentSessions;
    return { ...waiting, position: 1, limit, mayRun: false };
  };

  private static isIn(set: ProjectSet, { id, hostId }: Project) {
    if (set === 'local') return hostId === undefined;
    return set === 'hosts' || (set === 'one' && id === SampleProjects.ONE_ID);
  }

  private changeTab(id: number, changes: Partial<Tab>) {
    this.tabList = this.tabList.map((tab) => (tab.id === id ? { ...tab, ...changes } : tab));
    this.changed();
  }

  // Draws the demo again, with what was last said gone, unless there's something new to say.
  private changed(message = '') {
    this.message = message;
    this.version += 1;
    for (const listener of this.listeners) listener();
  }

  private readonly current = () => this.version;

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
