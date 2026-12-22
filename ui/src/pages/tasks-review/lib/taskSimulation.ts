import { useState, useSyncExternalStore } from 'react';
import { IdSource } from '@/lib/idSource';
import type { DemoSession } from './interfaces/DemoSession';
import type { DemoTask } from './interfaces/DemoTask';
import { SampleTasks } from './sampleTasks';

// What a demo shows at one moment: its tasks and sessions; what the panel beside the
// sidebar shows, the chat of a session (openSessionId) or a task (openTaskId); and whether
// the New task popup is open (creating). Each change makes a new one, so React tells one
// from the next.
type DemoNow = {
  tasks: DemoTask[];
  sessions: DemoSession[];
  openSessionId: number | null;
  openTaskId: number | null;
  creating: boolean;
};

// The tasks and sessions of one demo, played out without running Claude. Starting a task
// makes a session for it, named after it, in which Claude works for a few seconds and
// then answers, the same answer each time (see SampleTasks). The task is in progress
// meanwhile, and in review once Claude has answered, until you set it to something else
// on its ticket. An answer that comes while its chat isn't on screen leaves its session
// unread, and opening the chat marks it seen, as in the app.
//
// Each demo has one, made by useTaskSimulation, which draws the demo again as it changes.
export class TaskSimulation {
  // How long Claude works on a task before it answers, in ms.
  private static readonly WORK_MS = 4000;

  // Whether a task's chat is its session's, as in the option where a task is a session, so
  // that opening the task opens its session's answer.
  private readonly tasksAreSessions: boolean;
  private now: DemoNow;
  // Where new tasks' and sessions' numbers come from, after the samples'.
  private readonly ids = new IdSource(100);
  // Claude's work under way, each ending as its answer comes.
  private readonly timers = new Set<number>();
  private readonly listeners = new Set<() => void>();

  private constructor(tasksAreSessions: boolean) {
    this.tasksAreSessions = tasksAreSessions;
    this.now = TaskSimulation.firstState();
  }

  // The simulation of the demo that calls it, made once for it, which draws the demo again
  // each time it changes. With tasksAreSessions, a task's chat is its session's (see above).
  static useTaskSimulation(tasksAreSessions = false) {
    const [simulation] = useState(() => new TaskSimulation(tasksAreSessions));
    useSyncExternalStore(simulation.subscribe, simulation.getNow);
    return simulation;
  }

  tasks() {
    return this.now.tasks;
  }

  // The task numbered id, if there is one.
  task(id: number | null) {
    return this.now.tasks.find((task) => task.id === id);
  }

  sessions() {
    return this.now.sessions;
  }

  // The session numbered id, if there is one.
  session(id: number | null) {
    return this.now.sessions.find((session) => session.id === id);
  }

  // The sessions Claude has worked on the task numbered id in, oldest first.
  sessionsOf(id: number) {
    return this.now.sessions.filter((session) => session.taskId === id);
  }

  // The session whose chat the panel shows, or null while it shows a task.
  openSessionId() {
    return this.now.openSessionId;
  }

  // The task the panel shows, or null while it shows a session's chat.
  openTaskId() {
    return this.now.openTaskId;
  }

  // Whether the New task popup is open.
  isCreating() {
    return this.now.creating;
  }

  // Opens a session's chat in the panel, which marks it seen.
  readonly openChat = (id: number) => {
    this.change({ openSessionId: id, openTaskId: null, sessions: this.withSeen((session) => session.id === id) });
  };

  // Opens a task in the panel. When a task's chat is its session's, that marks the
  // session seen.
  readonly openTask = (id: number) => {
    this.change({
      openTaskId: id,
      openSessionId: null,
      sessions: this.tasksAreSessions ? this.withSeen((session) => session.taskId === id) : this.now.sessions,
    });
  };

  // Opens the New task popup, or closes it.
  readonly setCreating = (creating: boolean) => {
    this.change({ creating });
  };

  // A task from the New task popup, to do, which closes the popup and opens in the panel.
  readonly create = (title: string, description: string) => {
    const task: DemoTask = { id: this.ids.newId(), title, description, status: 'todo' };
    this.change({ tasks: [...this.now.tasks, task], creating: false, openTaskId: task.id, openSessionId: null });
  };

  // Starts Claude on the task numbered id, in a new session named after it, in the
  // project, where it answers after WORK_MS; the task is in progress meanwhile. Gives back
  // the session's number, for the demo to open its chat, or null when there's no such task.
  readonly start = (id: number) => {
    const task = this.task(id);
    if (!task) return null;
    const session: DemoSession = { id: this.ids.newId(), title: task.title, inProject: true, taskId: id, working: true, unread: false };
    this.change({ sessions: [...this.now.sessions, session], tasks: this.withStatus(id, 'in-progress') });
    const timer = window.setTimeout(() => {
      this.timers.delete(timer);
      this.finish(session.id);
    }, TaskSimulation.WORK_MS);
    this.timers.add(timer);
    return session.id;
  };

  // Where the task numbered id stands, as you set it on its ticket.
  readonly setStatus = (id: number, status: DemoTask['status']) => {
    this.change({ tasks: this.withStatus(id, status) });
  };

  // Puts the demo back as it began, stopping Claude's work under way.
  readonly startOver = () => {
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers.clear();
    this.change(TaskSimulation.firstState());
  };

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getNow = () => this.now;

  private change(changes: Partial<DemoNow>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }

  // Claude's answer comes in the session numbered id, unread unless its chat is on screen.
  // Its task waits in review, unless you've set it to something else meanwhile, or another
  // of its sessions is still at work.
  private finish(id: number) {
    const finished = this.session(id);
    if (finished?.taskId === undefined) return;
    const taskId = finished.taskId;
    const sessions = this.now.sessions.map((session) =>
      session.id === id ? { ...session, working: false, reply: SampleTasks.replyTo(taskId), unread: !this.isOnScreen(session) } : session,
    );
    const stillWorking = sessions.some((session) => session.taskId === taskId && session.working);
    const inReview = this.task(taskId)?.status === 'in-progress' && !stillWorking;
    this.change({ sessions, tasks: inReview ? this.withStatus(taskId, 'in-review') : this.now.tasks });
  }

  // Whether the session's chat is on screen: its own, or its task's when a task's chat is
  // its session's.
  private isOnScreen(session: DemoSession) {
    if (this.now.openSessionId === session.id) return true;
    return this.tasksAreSessions && session.taskId !== undefined && session.taskId === this.now.openTaskId;
  }

  // The sessions, with those that match marked seen.
  private withSeen(matches: (session: DemoSession) => boolean) {
    return this.now.sessions.map((session) => (matches(session) && session.unread ? { ...session, unread: false } : session));
  }

  // The tasks, with the one numbered id set to status.
  private withStatus(id: number, status: DemoTask['status']) {
    return this.now.tasks.map((task) => (task.id === id ? { ...task, status } : task));
  }

  // How each demo begins: the sample tasks and sessions, with the first task open.
  private static firstState(): DemoNow {
    return {
      tasks: SampleTasks.TASKS,
      sessions: SampleTasks.SESSIONS,
      openSessionId: null,
      openTaskId: SampleTasks.FIRST_OPEN_TASK,
      creating: false,
    };
  }
}
