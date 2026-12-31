import { useEffect, useRef } from 'react';
import type { ProjectCustomizations, TaskCustomizations } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import type { CustomizationsState } from './customizations-state/customizationsState';
import { LoadingCustomizations } from './customizations-state/loadingCustomizations';
import { ReadCustomizations } from './customizations-state/readCustomizations';
import { UnreadableCustomizations } from './customizations-state/unreadableCustomizations';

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

  private now: CustomizationsState = new LoadingCustomizations();
  // What the last project known gives Claude, which may be the one picked before this one.
  private lastProject?: ProjectCustomizations;
  private folder?: string;
  private hostId?: number;
  private readonly changes = new ChangeNotifier();
  // The read under way, so the answer to one asked before a change is dropped.
  private reading?: object;

  // The store of the page that calls it, for a task whose project is in folder, or undefined
  // for No project, on the host with the ID hostId, or undefined for the local machine, made
  // once for it, which draws the page again each time what Claude would have changes.
  static useCustomizationStore(folder?: string, hostId?: number): CustomizationStore {
    const made = useRef<CustomizationStore>(null);
    made.current ??= new CustomizationStore();
    const store = made.current;
    ChangeNotifier.useChanges(store.changes);
    useEffect(() => store.readFor(folder, hostId), [store, folder, hostId]);
    return store;
  }

  // Where reading what Claude would have stands: the skills the description can name, and
  // what the task's project gives Claude, once they're read.
  state(): CustomizationsState {
    return this.now;
  }

  // The skills the description can name, or none while they aren't known.
  knownSkills() {
    return this.now.skills();
  }

  // What the task's project gives Claude, or, while that's loading, what the one picked
  // before it gave, which the page keeps room for until then, so that what's under it doesn't
  // move up and down again. undefined when there's neither.
  ofLastProject() {
    return this.lastProject;
  }

  // Reads it again, as after it couldn't be read.
  readonly retry = () => {
    this.change(new LoadingCustomizations());
    this.read();
  };

  private readFor(folder?: string, hostId?: number) {
    this.folder = folder;
    this.hostId = hostId;
    this.change(this.knownOr(new LoadingCustomizations(), this.key()));
    this.read();
  }

  private read() {
    const reading = {};
    const key = this.key();
    this.reading = reading;
    window.skills
      .forTask(this.folder, this.hostId)
      .then(({ customizations }) => {
        if (customizations) CustomizationStore.known.set(key, customizations);
        if (this.reading === reading) this.change(this.knownOr(new UnreadableCustomizations(), key));
      })
      .catch((error: unknown) => {
        console.error("Couldn't read what Claude would have in the task's project:", error);
        if (this.reading === reading) this.change(this.knownOr(new UnreadableCustomizations(), key));
      });
  }

  // What was read last for key, or else unknown.
  private knownOr(unknown: CustomizationsState, key: string) {
    const known = CustomizationStore.known.get(key);
    return known ? new ReadCustomizations(known) : unknown;
  }

  private key() {
    return `${this.hostId ?? 'local'} ${this.folder ?? ''}`;
  }

  private change(now: CustomizationsState) {
    this.now = now;
    if (this.folder === undefined || now instanceof UnreadableCustomizations) this.lastProject = undefined;
    else if (now instanceof ReadCustomizations) this.lastProject = now.project;
    this.changes.notify();
  }
}
