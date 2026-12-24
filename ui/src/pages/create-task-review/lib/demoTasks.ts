import { useState, useSyncExternalStore } from 'react';
import type { Task } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import { SampleTasks } from './sampleTasks';
import { TaskText } from './taskText';

// What you write of a task as you make it.
type WrittenTask = Pick<Task, 'name' | 'description' | 'projectId'>;

// What the panel beside a demo's sidebar shows: a session's chat, the Tasks page, or the
// page of a task you've made.
type DemoPage = 'chat' | 'tasks' | 'task';

// What a demo shows at one moment: its tasks; what the panel shows (page), the task whose
// page is open (openTaskId), whether that page has kept a change (saved), and the session
// whose chat shows (sessionId); whether New task's form is open (writing), whether it takes
// the cursor as it opens (takesCursor), what's written in it (draft), and whether it lacks
// a name (nameMissing); the name typed in the table's last line, null while it's only a
// button (line); what's written in the box (box); and the task just made, whose row lights
// up (createdId). Each change makes a new one, so React tells one from the next.
type DemoNow = {
  tasks: Task[];
  page: DemoPage;
  openTaskId: number | null;
  saved: boolean;
  sessionId: number;
  writing: boolean;
  takesCursor: boolean;
  draft: WrittenTask;
  nameMissing: boolean;
  line: string | null;
  box: string;
  createdId: number | null;
};

// The tasks of one demo, and where you are in it. New task starts a task (startWriting),
// which is no task yet: what you write is a draft, and only Create task makes a task of it
// (create), which lights up in the table, once it has a name. Leaving the form any way but
// Cancel keeps the draft, and New task opens it again, as Linear keeps one; Cancel drops
// it (cancel). A task you've made opens on its own page, which keeps what you change as
// you type. Nothing is saved: Start over puts the demo back as it began.
//
// A demo begins with its form open and a sample task written in it, so that its Create
// task button shows as you come to it, without a press.
//
// Each demo has one, made by useDemoTasks, which draws the demo again as it changes.
export class DemoTasks {
  private static readonly NOTHING_WRITTEN: WrittenTask = { name: '', description: '', projectId: null };

  private now: DemoNow = DemoTasks.firstState();
  // Where new tasks' IDs come from, after the samples'.
  private ids = new IdSource(SampleTasks.NEXT_ID);
  private readonly listeners = new Set<() => void>();

  // The tasks of the demo that calls it, made once for it, which draws the demo again
  // each time they change.
  static useDemoTasks() {
    const [demo] = useState(() => new DemoTasks());
    useSyncExternalStore(demo.subscribe, demo.getNow);
    return demo;
  }

  tasks() {
    return this.now.tasks;
  }

  page() {
    return this.now.page;
  }

  // The session whose chat shows while the panel shows a chat.
  sessionId() {
    return this.now.sessionId;
  }

  // The task whose page is open, or undefined.
  openTask() {
    return this.now.page === 'task' ? this.now.tasks.find((task) => task.id === this.now.openTaskId) : undefined;
  }

  // Whether the open task's page has kept a change since it opened.
  isSaved() {
    return this.now.saved;
  }

  // Whether New task's form is open.
  isWriting() {
    return this.now.writing;
  }

  // Whether New task's form takes the cursor as it opens: once you've pressed New task,
  // but not in the form a demo begins with, as that would scroll the review to it.
  takesCursor() {
    return this.now.takesCursor;
  }

  // What's written in New task's form.
  draft() {
    return this.now.draft;
  }

  // Whether Create task was pressed with no name, until one is typed.
  isNameMissing() {
    return this.now.nameMissing;
  }

  // The name typed in the table's last line, or null while it's only a button.
  line() {
    return this.now.line;
  }

  // What's written in the box at the page's foot.
  box() {
    return this.now.box;
  }

  // The task just made, or null once you've gone elsewhere.
  createdId() {
    return this.now.createdId;
  }

  readonly openTasksPage = () => {
    this.goTo({ page: 'tasks' });
  };

  readonly openChat = (sessionId: number) => {
    this.goTo({ page: 'chat', sessionId });
  };

  // The task you open from the Tasks page, whose page opens in its place.
  readonly selectTask = (id: number) => {
    this.goTo({ page: 'task', openTaskId: id });
  };

  readonly startWriting = () => {
    this.change({ writing: true, takesCursor: true });
  };

  // Closes New task's form, keeping what's written in it.
  readonly stopWriting = () => {
    this.change({ writing: false, nameMissing: false });
  };

  readonly cancel = () => {
    this.change({ writing: false, nameMissing: false, draft: DemoTasks.NOTHING_WRITTEN });
  };

  readonly write = (changes: Partial<WrittenTask>) => {
    const nameMissing = this.now.nameMissing && changes.name === undefined;
    this.change({ draft: { ...this.now.draft, ...changes }, nameMissing });
  };

  // Makes a task of the draft, and says whether it did: without a name it doesn't, and the
  // form says so. With another, the form stays open for the next one, in the same project.
  readonly create = (another = false) => {
    const { draft } = this.now;
    if (!draft.name.trim()) {
      this.change({ nameMissing: true });
      return false;
    }
    this.add(draft);
    this.change({ writing: another, draft: { ...DemoTasks.NOTHING_WRITTEN, projectId: another ? draft.projectId : null } });
    return true;
  };

  readonly writeLine = (line: string | null) => {
    this.change({ line });
  };

  // Makes a task named as the table's last line says, which empties for the next one.
  readonly createFromLine = () => {
    const name = this.now.line?.trim();
    if (!name) return;
    this.add({ ...DemoTasks.NOTHING_WRITTEN, name });
    this.change({ line: '' });
  };

  readonly writeBox = (box: string) => {
    this.change({ box });
  };

  // Makes a task of what the box says, for the project picked in it, which stays picked.
  readonly createFromBox = () => {
    if (!this.now.box.trim()) return;
    this.add({ ...TaskText.split(this.now.box), projectId: this.now.draft.projectId });
    this.change({ box: '' });
  };

  // Changes the tasks whose IDs are ids alike, as a cell, the bar for the rows selected, or a
  // task's page does, which then says it's saved.
  readonly changeTasks = (ids: number[], changes: Partial<Omit<Task, 'id'>>) => {
    const tasks = this.now.tasks.map((task) => (ids.includes(task.id) ? { ...task, ...changes } : task));
    this.change({ tasks, saved: this.now.page === 'task' });
  };

  readonly deleteTasks = (ids: number[]) => {
    this.change({ tasks: this.now.tasks.filter((task) => !ids.includes(task.id)) });
  };

  readonly startOver = () => {
    this.ids = new IdSource(SampleTasks.NEXT_ID);
    this.change(DemoTasks.firstState());
  };

  // A new task of what's written, made now, to do and with no priority.
  private add(written: WrittenTask) {
    const { name, description, projectId } = written;
    const task: Task = {
      id: this.ids.newId(),
      name: name.trim(),
      description: description.trim(),
      projectId,
      status: 'todo',
      priority: 'none',
      createdAt: Date.now(),
    };
    this.change({ tasks: [...this.now.tasks, task], createdId: task.id });
  }

  // Shows something else in the panel, which closes New task's form, keeping its draft, and
  // forgets which task was just made, so its row doesn't light up again when you're back.
  private goTo(changes: Partial<DemoNow>) {
    this.change({ writing: false, nameMissing: false, saved: false, openTaskId: null, createdId: null, ...changes });
  }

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

  private static firstState(): DemoNow {
    return {
      tasks: SampleTasks.tasks(),
      page: 'tasks',
      openTaskId: null,
      saved: false,
      sessionId: SampleTasks.FIRST_SESSION,
      writing: true,
      takesCursor: false,
      draft: SampleTasks.HALF_WRITTEN,
      nameMissing: false,
      line: null,
      box: `${SampleTasks.HALF_WRITTEN.name}\n${SampleTasks.HALF_WRITTEN.description}`,
      createdId: null,
    };
  }
}
