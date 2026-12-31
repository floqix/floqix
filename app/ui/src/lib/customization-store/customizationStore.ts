import { useEffect, useRef } from 'react';
import type { Project, ProjectCustomizations, TaskCustomizations } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import type { CustomizationsState } from './customizationsState';
import { LoadingCustomizations } from './loadingCustomizations';
import { ReadCustomizations } from './readCustomizations';
import { UnreadableCustomizations } from './unreadableCustomizations';

// What Claude would have in a new session in a project, or in none (see TaskCustomizations), for
// two pages. A task's has the skills that its description can name, to complete and mark them by
// (see DescriptionEditor), and what the project it's in gives Claude, to show under the project
// (see ProjectField). A project's own names the project's own skills (see ProjectSkillsTab).
// It's read from claude as the page opens, through window.skills, in the project's folder, on its
// host, or where the app started for No project, and read again when you pick another project.
// What was read is kept for the app's run, so a page shows what was read last at once, while it
// reads it again, and a read that fails leaves that in place. Each page has one, made by
// useCustomizationStore.
export class CustomizationStore {
  // What was read last, for each project, by its ID, with its folder and host, which can change (see
  // key).
  private static readonly known = new Map<string, TaskCustomizations>();

  private now: CustomizationsState = new LoadingCustomizations();
  // What the last project known gives Claude, which may be the one picked before this one.
  private lastProject?: ProjectCustomizations;
  private project?: Project;
  private readonly changes = new ChangeNotifier();
  // The read under way, so the answer to one asked before a change is dropped.
  private reading?: object;

  // The store of the page that calls it, for project, or left out for a task in No project, made
  // once for it, which draws the page again each time what Claude would have changes.
  static useCustomizationStore(project?: Project): CustomizationStore {
    const made = useRef<CustomizationStore>(null);
    made.current ??= new CustomizationStore();
    const store = made.current;
    ChangeNotifier.useChanges(store.changes);
    useEffect(() => store.readFor(project), [store, CustomizationStore.key(project)]);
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

  private readFor(project?: Project) {
    this.project = project;
    this.change(this.knownOr(new LoadingCustomizations(), CustomizationStore.key(project)));
    this.read();
  }

  private read() {
    const reading = {};
    const key = CustomizationStore.key(this.project);
    this.reading = reading;
    window.skills
      .forTask({ projectId: this.project?.id, folder: this.project?.path, hostId: this.project?.hostId })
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

  // What tells what was read for project from the rest.
  private static key(project?: Project) {
    return project ? `${project.id} ${project.hostId ?? 'local'} ${project.path}` : 'none';
  }

  private change(now: CustomizationsState) {
    this.now = now;
    if (this.project === undefined || now instanceof UnreadableCustomizations) this.lastProject = undefined;
    else if (now instanceof ReadCustomizations) this.lastProject = now.project;
    this.changes.notify();
  }
}
