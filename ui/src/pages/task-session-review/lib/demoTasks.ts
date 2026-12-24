import { useEffect, useState, useSyncExternalStore } from 'react';
import { TaskProgress, type TaskEvent } from '@/components/sidebar/services/sessions/taskProgress';
import { TaskPrompt } from '@/components/sidebar/services/sessions/taskPrompt';
import type { Project, Task, TaskDraft } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import type { DemoSession } from './interfaces/DemoSession';
import { SampleTasks } from './sampleTasks';

// What a demo's panel shows: the Tasks page, a session's chat, a task's page, or the one
// New task opens.
type DemoPage = 'tasks' | 'chat' | 'task' | 'new-task';

// All that a demo shows at one moment, and which go at the demo it is (run), as Start over
// begins another. Each change makes a new one, so React tells one from the next.
type DemoNow = {
  run: number;
  page: DemoPage;
  projects: Project[];
  tasks: Task[];
  sessions: DemoSession[];
  openSessionId: number | null;
  openTaskId: number | null;
  draft: TaskDraft;
};

// The tasks and the sessions of one demo, and what its panel has open. A task set to To do
// is picked up as in the app, by its own session or a new one named after it, in which a
// mock of Claude works for a few seconds, then leaves an unread answer and the task at
// Review. The session at work as the demo begins stays so. Allowing the command that a
// session asks to run has it go on. Nothing is saved: Start over puts the demo back as it
// began.
//
// Each demo has one, made by useDemoTasks, which draws the demo again as it changes.
export class DemoTasks {
  // How long the app takes to pick a task up, and Claude to do each step of its work.
  private static readonly PICK_UP_MS = 1200;
  private static readonly STEP_MS = 2200;

  private static readonly STEPS = ['Reading parser.ts', 'Editing parser.ts', 'Editing parser.test.ts', 'Running npm test'];

  private static readonly NO_DRAFT: TaskDraft = { name: '', description: '', projectId: null };

  private readonly runs = new IdSource();
  private now: DemoNow = this.firstState();
  private readonly taskIds = new IdSource(SampleTasks.TASKS.length + 1);
  private readonly sessionIds = new IdSource(SampleTasks.sessions(0).length + 1);
  // What each session at work does next, by the session's ID.
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private readonly listeners = new Set<() => void>();

  // The tasks and sessions of the demo that calls it, made once for it.
  static useDemoTasks() {
    const [demo] = useState(() => new DemoTasks());
    useSyncExternalStore(demo.subscribe, demo.snapshot);
    useEffect(demo.play, [demo]);
    return demo;
  }

  // What Claude does on a task, step after step, over and over when it never ends.
  private static *steps(endless: boolean) {
    do yield* DemoTasks.STEPS;
    while (endless);
  }

  run() {
    return this.now.run;
  }

  page() {
    return this.now.page;
  }

  projects() {
    return this.now.projects;
  }

  tasks() {
    return this.now.tasks;
  }

  sessions() {
    return this.now.sessions;
  }

  draft() {
    return this.now.draft;
  }

  // The session that picked task up, or undefined while none has.
  sessionOn(task: Task) {
    return this.now.sessions.find((session) => session.taskId === task.id);
  }

  // The session whose chat is open, or the task whose page is, or undefined while the
  // panel shows something else.
  openSession() {
    return this.now.page === 'chat' ? this.now.sessions.find((session) => session.id === this.now.openSessionId) : undefined;
  }

  openTask() {
    return this.now.page === 'task' ? this.now.tasks.find((task) => task.id === this.now.openTaskId) : undefined;
  }

  readonly openTasksPage = () => {
    this.change({ page: 'tasks' });
  };

  // Opens the chat of the session with this ID, which marks it read, and unfolds its
  // project in the sidebar, so its row shows there, selected.
  readonly openChat = (id: number) => {
    const projectId = this.now.sessions.find((session) => session.id === id)?.projectId;
    this.change({
      page: 'chat',
      openSessionId: id,
      projects: this.now.projects.map((project) => (project.id === projectId ? { ...project, open: true } : project)),
    });
    this.changeSession(id, { unseen: false });
  };

  readonly openTaskPage = (id: number) => {
    this.change({ page: 'task', openTaskId: id });
  };

  readonly openNewTask = () => {
    this.change({ page: 'new-task' });
  };

  readonly toggleProject = (id: number) => {
    this.change({ projects: this.now.projects.map((project) => (project.id === id ? { ...project, open: !project.open } : project)) });
  };

  // Changes each of the tasks with these IDs alike. One set to To do is picked up.
  readonly changeTasks = (ids: number[], changes: Partial<Omit<Task, 'id'>>) => {
    this.change({ tasks: this.now.tasks.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task)) });
    if (changes.status === 'todo') for (const id of ids) this.pickUp(id);
  };

  readonly deleteTasks = (ids: number[]) => {
    this.change({ tasks: this.now.tasks.filter((task) => !ids.includes(task.id)) });
  };

  readonly createNamed = (name: string) => {
    this.create({ ...DemoTasks.NO_DRAFT, name });
  };

  readonly changeDraft = (changes: Partial<TaskDraft>) => {
    this.change({ draft: { ...this.now.draft, ...changes } });
  };

  readonly createDraft = () => {
    this.create(this.now.draft);
    this.discardDraft();
  };

  readonly discardDraft = () => {
    this.change({ page: 'tasks', draft: DemoTasks.NO_DRAFT });
  };

  readonly renameSession = (id: number, title: string) => {
    this.changeSession(id, { title });
  };

  readonly markUnread = (id: number) => {
    this.changeSession(id, { unseen: true });
  };

  // Deletes a session, which leaves its task with none, and goes back to the Tasks page
  // from its chat.
  readonly deleteSession = (id: number) => {
    clearTimeout(this.timers.get(id));
    this.happened('deleted', id);
    this.change({
      page: this.openSession()?.id === id ? 'tasks' : this.now.page,
      sessions: this.now.sessions.filter((session) => session.id !== id),
    });
  };

  // Allows the command that the session asks to run, which Claude then runs, and finishes.
  readonly allow = (id: number) => {
    this.changeSession(id, { asking: false, command: undefined, step: 'Running npm test' });
    this.happened('working', id);
    this.next(id, DemoTasks.STEP_MS, () => this.finish(id));
  };

  // Denies it, which stops Claude there.
  readonly deny = (id: number) => {
    this.changeSession(id, { asking: false, command: undefined, working: false, answeredAt: Date.now(), reply: 'You denied the command, so Claude stopped.' });
  };

  readonly startOver = () => {
    this.stop();
    this.change(this.firstState());
    this.play();
  };

  // Has the session at work as the demo begins go on, until the demo leaves the page,
  // which calls what it hands back.
  private readonly play = () => {
    this.work(SampleTasks.AT_WORK, DemoTasks.steps(true));
    return this.stop;
  };

  private readonly stop = () => {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
  };

  private create(draft: TaskDraft) {
    const task: Task = { ...draft, id: this.taskIds.newId(), status: 'none', priority: 'none', createdAt: Date.now() };
    this.change({ tasks: [...this.now.tasks, task] });
  }

  // Claude is asked to work on the task with this ID, in its session, or in a new one
  // named after it when it has none.
  private pickUp(taskId: number) {
    const task = this.now.tasks.find((each) => each.id === taskId);
    if (!task) return;
    const before = this.sessionOn(task);
    const session: DemoSession = {
      ...(before ?? { id: this.sessionIds.newId(), title: task.name.trim() || 'New task', projectId: task.projectId, renamed: true, taskId }),
      lastMessageAt: Date.now(),
      message: TaskPrompt.of(task, before !== undefined),
      working: true,
      asking: false,
      failed: false,
      unseen: false,
      step: 'Starting',
      command: undefined,
      reply: undefined,
    };
    const { sessions } = this.now;
    this.change({ sessions: before ? sessions.map((each) => (each.id === session.id ? session : each)) : [...sessions, session] });
    this.next(session.id, DemoTasks.PICK_UP_MS, () => {
      this.happened('picked-up', session.id);
      this.work(session.id, DemoTasks.steps(false));
    });
  }

  // Claude takes the next of steps in the session, and the ones after it, and is done when
  // there are none left.
  private work(id: number, steps: Iterator<string>) {
    const step = steps.next();
    if (step.done) {
      this.finish(id);
      return;
    }
    this.changeSession(id, { step: step.value });
    this.next(id, DemoTasks.STEP_MS, () => this.work(id, steps));
  }

  // Claude answers, unread unless its chat is open, and sets the task to Review.
  private finish(id: number) {
    const session = this.now.sessions.find((each) => each.id === id);
    this.changeSession(id, {
      working: false,
      step: undefined,
      answeredAt: Date.now(),
      unseen: this.openSession()?.id !== id,
      reply: "It's done, and the tests pass. Look it over when you have a moment.",
    });
    this.change({ tasks: this.now.tasks.map((task) => (task.id === session?.taskId && task.status === 'doing' ? { ...task, status: 'review' } : task)) });
  }

  // Moves the status of the session's task on, as the app does when event happens there.
  private happened(event: TaskEvent, id: number) {
    const sessions = this.now.sessions.filter((session) => session.id === id);
    this.change({ tasks: TaskProgress.after(event, sessions, this.now.tasks) });
  }

  // What the session does next, once ms have passed, in place of what it was about to do.
  private next(id: number, ms: number, then: () => void) {
    clearTimeout(this.timers.get(id));
    this.timers.set(id, setTimeout(then, ms));
  }

  private firstState(): DemoNow {
    return {
      run: this.runs.newId(),
      page: 'tasks',
      projects: SampleTasks.PROJECTS,
      tasks: SampleTasks.TASKS,
      sessions: SampleTasks.sessions(Date.now()),
      openSessionId: null,
      openTaskId: null,
      draft: DemoTasks.NO_DRAFT,
    };
  }

  private changeSession(id: number, changes: Partial<DemoSession>) {
    this.change({ sessions: this.now.sessions.map((session) => (session.id === id ? { ...session, ...changes } : session)) });
  }

  private change(changes: Partial<DemoNow>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.now;
}
