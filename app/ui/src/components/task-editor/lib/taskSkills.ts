import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { SlashCommand } from '@/lib/bridge';

// The skills a task's description can name: those a session on the task would have,
// 'loading' while they're read for the first time, or 'unreadable' while they can't be,
// as while the project's host is offline.
export type TaskSkillList = SlashCommand[] | 'loading' | 'unreadable';

// The skills a session that works on a task would have, for its page to complete and mark
// them by (see TaskEditor): read from claude as the page opens, through window.skills, in
// the task's project's folder, on its host, or where the app started for No project, and
// read again when you pick another project. They're kept for the app's run, so a page
// shows what was read last at once, while it reads them again, and a read that fails
// leaves that in place. Each page has one, made by useTaskSkills.
export class TaskSkills {
  // What was read last, for each folder and host, in "<hostId or local> <folder>".
  private static readonly known = new Map<string, SlashCommand[]>();

  private now: TaskSkillList = 'loading';
  private folder: string | undefined;
  private hostId: number | null = null;
  private readonly listeners = new Set<() => void>();
  // The read under way, so the answer to one asked before a change is dropped.
  private reading: object | undefined;

  // The skills for the page that calls it, of the task's project, in folder, on the host
  // with the ID hostId, or null for the local machine, made once for it, which draws the
  // page again each time they change.
  static useTaskSkills(folder: string | undefined, hostId: number | null): TaskSkills {
    const made = useRef<TaskSkills | null>(null);
    made.current ??= new TaskSkills();
    const skills = made.current;
    useSyncExternalStore(skills.subscribe, skills.list);
    useEffect(() => skills.readFor(folder, hostId), [skills, folder, hostId]);
    return skills;
  }

  readonly list = (): TaskSkillList => this.now;

  // The skills, or none while they're loading or can't be read.
  known(): SlashCommand[] {
    return Array.isArray(this.now) ? this.now : [];
  }

  // Reads them again, as after they couldn't be read.
  readonly retry = () => {
    this.change('loading');
    this.read();
  };

  private readFor(folder: string | undefined, hostId: number | null) {
    this.folder = folder;
    this.hostId = hostId;
    this.change(TaskSkills.known.get(this.key()) ?? 'loading');
    this.read();
  }

  private read() {
    const reading = {};
    const key = this.key();
    this.reading = reading;
    window.skills
      .forTask(this.folder, this.hostId)
      .then((skills) => {
        if (skills) TaskSkills.known.set(key, skills);
        if (this.reading === reading) this.change(TaskSkills.known.get(key) ?? 'unreadable');
      })
      .catch((error: unknown) => {
        console.error("Couldn't read the task's skills:", error);
        if (this.reading === reading) this.change(TaskSkills.known.get(key) ?? 'unreadable');
      });
  }

  private key() {
    return `${this.hostId ?? 'local'} ${this.folder ?? ''}`;
  }

  private change(list: TaskSkillList) {
    this.now = list;
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
