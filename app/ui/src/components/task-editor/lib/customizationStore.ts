import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { ProjectCustomizations, SlashCommand, TaskCustomizations } from '@/lib/bridge';

// What there is in the place of something that isn't known: 'loading' while it's read for
// the first time, or 'unreadable' while it can't be, as while the project's host is offline.
type Unknown = 'loading' | 'unreadable';

// The skills a task's description can name: those a session on the task would have.
export type TaskSkillList = SlashCommand[] | Unknown;

// What Claude would have in a session that works on a task (see TaskCustomizations), for its
// page: the skills its description can name, to complete and mark them by (see
// DescriptionEditor), and what the project it's in gives Claude, to show under the project
// (see ProjectField). It's read from claude as the page opens, through window.skills, in the
// project's folder, on its host, or where the app started for No project, and read again
// when you pick another project. What was read is kept for the app's run, so a page shows
// what was read last at once, while it reads it again, and a read that fails leaves that in
// place. Each page has one, made by useCustomizationStore.
export class CustomizationStore {
  // What was read last, for each folder and host, in "<hostId or local> <folder>".
  private static readonly known = new Map<string, TaskCustomizations>();

  private now: TaskCustomizations | Unknown = 'loading';
  // What the last project known gives Claude, which may be the one picked before this one.
  private lastProject: ProjectCustomizations | undefined;
  private folder: string | undefined;
  private hostId: number | null = null;
  private readonly listeners = new Set<() => void>();
  // The read under way, so the answer to one asked before a change is dropped.
  private reading: object | undefined;

  // The store of the page that calls it, for a task whose project is in folder, or undefined
  // for No project, on the host with the ID hostId, or null for the local machine, made once
  // for it, which draws the page again each time what Claude would have changes.
  static useCustomizationStore(folder: string | undefined, hostId: number | null): CustomizationStore {
    const made = useRef<CustomizationStore | null>(null);
    made.current ??= new CustomizationStore();
    const store = made.current;
    useSyncExternalStore(store.subscribe, store.current);
    useEffect(() => store.readFor(folder, hostId), [store, folder, hostId]);
    return store;
  }

  // The skills the description can name.
  skills(): TaskSkillList {
    return typeof this.now === 'string' ? this.now : this.now.skills;
  }

  // The skills the description can name, or none while they aren't known.
  knownSkills(): SlashCommand[] {
    const skills = this.skills();
    return typeof skills === 'string' ? [] : skills;
  }

  // What the task's project gives Claude.
  ofProject(): ProjectCustomizations | Unknown {
    return typeof this.now === 'string' ? this.now : this.now.project;
  }

  // What the task's project gives Claude, or, while that's loading, what the one picked
  // before it gave, which the page keeps room for until then, so that what's under it doesn't
  // move up and down again. undefined when there's neither.
  ofLastProject(): ProjectCustomizations | undefined {
    return this.lastProject;
  }

  // Reads it again, as after it couldn't be read.
  readonly retry = () => {
    this.change('loading');
    this.read();
  };

  private readonly current = () => this.now;

  private readFor(folder: string | undefined, hostId: number | null) {
    this.folder = folder;
    this.hostId = hostId;
    this.change(CustomizationStore.known.get(this.key()) ?? 'loading');
    this.read();
  }

  private read() {
    const reading = {};
    const key = this.key();
    this.reading = reading;
    window.skills
      .forTask(this.folder, this.hostId)
      .then((customizations) => {
        if (customizations) CustomizationStore.known.set(key, customizations);
        if (this.reading === reading) this.change(CustomizationStore.known.get(key) ?? 'unreadable');
      })
      .catch((error: unknown) => {
        console.error("Couldn't read what Claude would have in the task's project:", error);
        if (this.reading === reading) this.change(CustomizationStore.known.get(key) ?? 'unreadable');
      });
  }

  private key() {
    return `${this.hostId ?? 'local'} ${this.folder ?? ''}`;
  }

  private change(now: TaskCustomizations | Unknown) {
    this.now = now;
    if (this.folder === undefined || now === 'unreadable') this.lastProject = undefined;
    else if (now !== 'loading') this.lastProject = now.project;
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
