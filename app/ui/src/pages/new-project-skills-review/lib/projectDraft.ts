import { LimitDraft } from '@/components/project-advanced-section/lib/limitDraft';
import type { DemoHost } from './interfaces/DemoHost';
import type { DemoProject } from './interfaces/DemoProject';
import type { DraftProblems } from './interfaces/DraftProblems';
import { SampleProjects } from './sampleProjects';

// What you've filled in of New project or Project settings, until you create the project or save
// it: its name, its folder, where it is, its limit on concurrent sessions, and what you've picked
// for it from the Skills page, by ID. It starts from started, and calls onChange after each change.
// id tells it from the drafts before it.
export class ProjectDraft {
  // The longest name a project takes, as in New project now.
  static readonly MAX_NAME = 100;

  readonly id: number;
  readonly started: DemoProject;
  private readonly onChange: () => void;
  private nameNow: string;
  private folderNow: string;
  private hostNow: DemoHost;
  private limitNow: LimitDraft;
  private advanced = false;
  private wrong: DraftProblems = {};
  private picksNow: ReadonlySet<string>;

  constructor(id: number, started: DemoProject, onChange: () => void) {
    this.id = id;
    this.started = started;
    this.onChange = onChange;
    this.nameNow = started.name;
    this.folderNow = started.folder;
    this.hostNow = started.host;
    this.limitNow = LimitDraft.of(started.limit);
    this.picksNow = new Set(started.picks);
  }

  name() {
    return this.nameNow;
  }

  folder() {
    return this.folderNow;
  }

  host() {
    return this.hostNow;
  }

  limit() {
    return this.limitNow;
  }

  // Whether the Advanced settings are expanded.
  advancedOpen() {
    return this.advanced;
  }

  // What Create project or Save found wrong, until it changes.
  problems() {
    return this.wrong;
  }

  picks() {
    return this.picksNow;
  }

  typeName(name: string) {
    const { name: _, ...rest } = this.wrong;
    this.wrong = rest;
    this.nameNow = name;
    this.onChange();
  }

  typeFolder(folder: string) {
    const { folder: _, ...rest } = this.wrong;
    this.wrong = rest;
    this.folderNow = folder;
    this.onChange();
  }

  // Picks a folder as Browse… does, which names the project after it while it has no name.
  browse() {
    this.typeFolder(`${this.hostNow.folders}${SampleProjects.BROWSED}`);
    if (!this.nameNow.trim()) this.typeName(SampleProjects.BROWSED);
  }

  // A folder on one machine means nothing on another, so it goes with the machine.
  pickHost(host: DemoHost) {
    if (host === this.hostNow) return;
    this.hostNow = host;
    this.typeFolder('');
  }

  setLimit(limit: LimitDraft) {
    const { limit: _, ...rest } = this.wrong;
    this.wrong = rest;
    this.limitNow = limit;
    this.onChange();
  }

  toggleAdvanced() {
    this.advanced = !this.advanced;
    this.onChange();
  }

  // Picks those whose IDs are ids, or takes them off (on).
  pick(ids: string[], on: boolean) {
    this.replacePicks(on ? [...this.picksNow, ...ids] : [...this.picksNow].filter((id) => !ids.includes(id)));
  }

  replacePicks(ids: Iterable<string>) {
    this.picksNow = new Set(ids);
    this.onChange();
  }

  // Whether the project can be created or saved as it is. What's wrong shows until it changes.
  check() {
    this.wrong = {
      ...(this.nameNow.trim() === '' && { name: 'Give the project a name.' }),
      ...(this.folderNow.trim() === '' && { folder: this.hostNow.local ? 'Give the folder the project is in.' : `Give the folder's absolute path on ${this.hostNow.name}.` }),
      ...(!this.limitNow.canSave() && { limit: true }),
    };
    if (this.wrong.limit) this.advanced = true;
    this.onChange();
    return Object.keys(this.wrong).length === 0;
  }

  // The project as you've filled it in.
  project(): DemoProject {
    return { ...this.started, name: this.nameNow.trim(), folder: this.folderNow.trim(), host: this.hostNow, limit: this.limitNow.limit(), picks: [...this.picksNow] };
  }
}
