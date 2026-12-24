import { useState, useSyncExternalStore } from 'react';
import { TaskPrompt } from '@/components/sidebar/services/sessions/taskPrompt';
import type { Project, Task, TaskDraft } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import type { DemoSession } from './interfaces/DemoSession';
import { SampleTasks } from './sampleTasks';

// What the panel beside a demo's sidebar shows: the Tasks page, the page New task opens, or
// a task's page or a session's chat, by the ID of the task or the session.
type DemoView = { page: 'tasks' | 'new-task' } | { page: 'task' | 'session'; id: number };

// The light on a task's row as Claude picks it up, and on its session in the sidebar with
// it (onSession), or on the row alone as the task is created. Each has an ID of its own, so
// that another on the same task plays afresh.
type Glow = { id: number; taskId: number; onSession: boolean };

// What a demo shows at one moment. Each change makes a new one, so React tells one from the
// next.
type DemoNow = { tasks: Task[]; sessions: DemoSession[]; projects: Project[]; view: DemoView; draft: TaskDraft; glows: Glow[] };

// The tasks and the sessions of one demo, and what its panel shows. They do what the app's
// do (see Sessions): a task set to To do gets a session in its project, or goes to the one
// it has, and Claude picks it up there a moment later, which moves the task to In progress.
// Claude then takes a few seconds rather than minutes to finish it, which leaves the task
// at Review and its session unread. No claude runs, and nothing is saved.
//
// Each demo has one, made by useDemoTasks, which draws the demo again as it changes.
export class DemoTasks {
  // How long Claude takes to pick up a task at To do, about as long as in the app, and to
  // finish it, long enough to look for its session meanwhile.
  private static readonly PICKS_UP_AFTER_MS = 400;
  private static readonly FINISHES_AFTER_MS = 12_000;

  private static readonly NOTHING_WRITTEN: TaskDraft = { name: '', description: '', projectId: null };

  private now: DemoNow = {
    tasks: SampleTasks.tasks(),
    sessions: SampleTasks.sessions(),
    projects: SampleTasks.PROJECTS,
    view: { page: 'tasks' },
    draft: DemoTasks.NOTHING_WRITTEN,
    glows: [],
  };
  private readonly taskIds = new IdSource(SampleTasks.NEXT_TASK_ID);
  private readonly sessionIds = new IdSource(SampleTasks.NEXT_SESSION_ID);
  private readonly glowIds = new IdSource();
  private readonly listeners = new Set<() => void>();

  // The tasks of the demo that calls it, made once for it, which draws the demo again each
  // time they change.
  static useDemoTasks() {
    const [demo] = useState(() => new DemoTasks());
    useSyncExternalStore(demo.subscribe, demo.snapshot);
    return demo;
  }

  tasks() {
    return this.now.tasks;
  }

  projects() {
    return this.now.projects;
  }

  // The sessions in the project whose ID is projectId, or in none for null, in the
  // sidebar's order.
  sessionsIn(projectId: number | null) {
    return this.now.sessions.filter((session) => session.projectId === projectId);
  }

  // The session that works on the task whose ID is taskId, or undefined while it has none.
  sessionOf(taskId: number) {
    return this.now.sessions.find((session) => session.taskId === taskId);
  }

  // What's written on the page New task opens.
  draft() {
    return this.now.draft;
  }

  // Which page of the app the panel shows.
  page() {
    return this.now.view.page;
  }

  // The task whose page is open, or undefined.
  openTask() {
    const { view, tasks } = this.now;
    return view.page === 'task' ? tasks.find((task) => task.id === view.id) : undefined;
  }

  // The session whose chat is open, or undefined.
  openSession() {
    const { view, sessions } = this.now;
    return view.page === 'session' ? sessions.find((session) => session.id === view.id) : undefined;
  }

  // The ID of the light on a task's row, or undefined while it has none.
  rowGlow(taskId: number) {
    return this.now.glows.find((glow) => glow.taskId === taskId)?.id;
  }

  // The ID of the light on a session's row, or undefined while it has none.
  sessionGlow(session: DemoSession) {
    return this.now.glows.find((glow) => glow.onSession && glow.taskId === session.taskId)?.id;
  }

  readonly showTasks = () => {
    this.show({ page: 'tasks' });
  };

  readonly showNewTask = () => {
    this.show({ page: 'new-task' });
  };

  readonly showTask = (id: number) => {
    this.show({ page: 'task', id });
  };

  // Opens a session's chat, which marks it read.
  readonly showSession = (id: number) => {
    this.show({ page: 'session', id });
    this.changeSession(id, { unread: false });
  };

  readonly toggleProject = (id: number) => {
    this.change({ projects: this.now.projects.map((project) => (project.id === id ? { ...project, open: !project.open } : project)) });
  };

  // Changes the tasks whose IDs are ids alike, as a cell, the bar for the rows selected or
  // a task's page does. Setting them to To do has Claude start on each.
  readonly changeTasks = (ids: number[], changes: Partial<Omit<Task, 'id'>>) => {
    this.change({ tasks: this.now.tasks.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task)) });
    if (changes.status === 'todo') for (const id of ids) this.startOn(id);
  };

  // What Start does: it sets the tasks to To do.
  readonly start = (ids: number[]) => {
    this.changeTasks(ids, { status: 'todo' });
  };

  readonly deleteTasks = (ids: number[]) => {
    this.change({ tasks: this.now.tasks.filter((task) => !ids.includes(task.id)) });
  };

  // A new task with nothing but its name, as the table's last row creates one.
  readonly createTask = (name: string) => {
    this.add({ ...DemoTasks.NOTHING_WRITTEN, name });
  };

  readonly writeDraft = (changes: Partial<TaskDraft>) => {
    this.change({ draft: { ...this.now.draft, ...changes } });
  };

  // Makes a task of the draft and goes back to the Tasks page.
  readonly createDraft = () => {
    const { draft } = this.now;
    this.discardDraft();
    return this.add(draft);
  };

  // As createDraft, and has Claude start on the task at once.
  readonly createAndStartDraft = () => {
    this.start([this.createDraft()]);
  };

  readonly discardDraft = () => {
    this.change({ draft: DemoTasks.NOTHING_WRITTEN });
    this.showTasks();
  };

  // Takes out a light that has played.
  readonly endGlow = (id: number) => {
    this.change({ glows: this.now.glows.filter((glow) => glow.id !== id) });
  };

  // Adds a task of what's written, with no status, and hands back its ID.
  private add({ name, description, projectId }: TaskDraft) {
    const task: Task = {
      id: this.taskIds.newId(),
      name: name.trim(),
      description: description.trim(),
      projectId,
      status: 'none',
      priority: 'none',
      createdAt: Date.now(),
    };
    this.change({ tasks: [...this.now.tasks, task] });
    this.lightUp(task.id, false);
    return task.id;
  }

  // Has Claude start on a task at To do, in the session it has or in a new one, both of
  // whose rows light up.
  private startOn(taskId: number) {
    const task = this.now.tasks.find((each) => each.id === taskId);
    if (!task) return;
    const had = this.sessionOf(taskId);
    const asked = { message: TaskPrompt.of(task, Boolean(had)), reply: SampleTasks.replyTo(task), sentAt: Date.now(), working: true, unread: false };
    if (had) {
      this.changeSession(had.id, asked);
    } else {
      const session: DemoSession = { id: this.sessionIds.newId(), title: task.name, projectId: task.projectId, taskId, ...asked };
      this.change({ sessions: [...this.now.sessions, session] });
    }
    this.lightUp(taskId, true);
    setTimeout(() => this.moveOn(taskId, 'todo', 'doing'), DemoTasks.PICKS_UP_AFTER_MS);
    setTimeout(() => this.finish(taskId, asked.sentAt), DemoTasks.FINISHES_AFTER_MS);
  }

  // Claude finishes the task it was asked to work on at askedAt, unless it has been asked
  // again since.
  private finish(taskId: number, askedAt: number) {
    const session = this.sessionOf(taskId);
    if (session?.sentAt !== askedAt) return;
    this.changeSession(session.id, { working: false, unread: this.openSession() !== session });
    this.moveOn(taskId, 'doing', 'review');
  }

  // Moves a task on from one status to another, unless you've given it a third since.
  private moveOn(taskId: number, from: Task['status'], to: Task['status']) {
    this.change({ tasks: this.now.tasks.map((task) => (task.id === taskId && task.status === from ? { ...task, status: to } : task)) });
  }

  private changeSession(id: number, changes: Partial<DemoSession>) {
    this.change({ sessions: this.now.sessions.map((session) => (session.id === id ? { ...session, ...changes } : session)) });
  }

  private lightUp(taskId: number, onSession: boolean) {
    const glow = { id: this.glowIds.newId(), taskId, onSession };
    this.change({ glows: [...this.now.glows.filter((each) => each.taskId !== taskId), glow] });
  }

  // Shows something else in the panel, which ends the lights on what it leaves, so they
  // don't play again when you're back.
  private show(view: DemoView) {
    this.change({ view, glows: [] });
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.now;

  private change(changes: Partial<DemoNow>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }
}
