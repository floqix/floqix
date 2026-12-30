import { ChangeNotifier } from '@/lib/changeNotifier';
import { IdSource } from '@/lib/idSource';
import { CopyStates } from '../copy-state/copyStates';
import type { DemoScenario } from '../demo-scenario/demoScenario';
import type { DemoHost } from '../interfaces/DemoHost';
import type { DemoProject } from '../interfaces/DemoProject';
import type { ProjectCopy } from '../interfaces/ProjectCopy';
import type { Library } from '../library/library';
import { SampleLibrary } from '../library/sampleLibrary';
import { PickWords } from '../pickWords';
import { ProjectDraft } from '../projectDraft';
import { SampleProjects } from '../sampleProjects';

// The app as a demo has it, all of it simulated, from the demo's scenario on: what's on the Skills
// page, New project or Project settings, whichever is open, with what you've filled in, the project
// you've created or whose settings they are, and its copies of what you picked, which take a moment
// to make, longer in a container or on an SSH host. It touches no file.
export class DemoApp {
  // How long a copy takes in ms, on the local machine and elsewhere, and how much longer each one
  // takes than the one before it, as they'd finish one after another.
  private static readonly LOCAL_TIME = 900;
  private static readonly REMOTE_TIME = 1900;
  private static readonly STAGGER = 220;

  readonly hosts: DemoHost[];
  private readonly changes = new ChangeNotifier();
  private readonly timers = new Set<number>();
  private readonly draftIds = new IdSource();
  private readonly copies: Map<string, ProjectCopy>;
  private libraryNow: Library;
  private projectNow?: DemoProject;
  // New project and Project settings as you left them, and whichever of the two is open.
  private newProject?: ProjectDraft;
  private settings?: ProjectDraft;
  private openForm?: ProjectDraft;
  private skillsPageOpen = false;
  private used = false;
  private said = '';
  private readonly newProjectPicks?: string[];

  // newProjectPicks are the IDs of what a new project starts with, in an option where it does.
  constructor(scenario: DemoScenario, newProjectPicks?: string[]) {
    this.hosts = scenario.hosts;
    this.libraryNow = scenario.library;
    this.copies = new Map(scenario.copies);
    this.newProjectPicks = newProjectPicks;
    if (scenario.isNew) {
      this.newProject = this.newDraftOf(scenario.project);
      this.openForm = this.newProject;
    } else {
      this.projectNow = scenario.project;
      this.settings = this.draftOf(scenario.project);
      this.openForm = this.settings;
    }
  }

  // Has the component that calls it drawn again after each change in demo.
  static useChanges(demo: DemoApp) {
    ChangeNotifier.useChanges(demo.changes);
  }

  library() {
    return this.libraryNow;
  }

  // The project you created, or whose settings they are, if any.
  project() {
    return this.projectNow;
  }

  // What's filled in of New project or Project settings while either is open.
  form() {
    return this.openForm;
  }

  // Whether what's open is New project.
  isNew() {
    return this.openForm !== undefined && this.openForm === this.newProject;
  }

  // Whether the Skills page is open in the form's place.
  onSkillsPage() {
    return this.skillsPageOpen;
  }

  // Whether what opens may take the focus: once you've used the demo, but not as the review shows it.
  takesFocus() {
    return this.used;
  }

  // Has what opens from now on take the focus, as you've used the demo.
  markUsed() {
    this.used = true;
  }

  // What has just happened, for screen readers.
  announcement() {
    return this.said;
  }

  // The project's copy of what has the ID id, if there is one.
  copyOf(id: string) {
    return this.copies.get(id);
  }

  // How the project's copies are, taken together: the state that matters most (see
  // CopyStates.WORST_FIRST), if there are any.
  worstState() {
    const states = [...this.copies.values()].map((copy) => copy.state);
    return CopyStates.WORST_FIRST.find((state) => states.includes(state));
  }

  openNewProject() {
    this.newProject ??= this.newDraftOf(SampleProjects.EMPTY);
    this.show(this.newProject);
  }

  openSettings() {
    if (!this.projectNow) return;
    this.settings ??= this.draftOf(this.projectNow);
    this.show(this.settings);
  }

  // Leaves what's open, as you left it for when you come back.
  leave() {
    this.show();
  }

  // Closes what's open and discards what you filled in.
  cancel() {
    if (this.isNew()) this.newProject = undefined;
    else this.settings = undefined;
    this.show();
  }

  // Creates the project or saves its settings, once nothing is wrong with them, and says whether it
  // did.
  save() {
    const draft = this.openForm;
    if (!draft?.check()) return false;
    const isNew = this.isNew();
    if (isNew) {
      this.copies.clear();
      this.newProject = undefined;
    }
    this.settings = undefined;
    this.projectNow = draft.project();
    this.matchPicks(this.projectNow);
    this.said = `${isNew ? 'Created' : 'Saved'} ${this.projectNow.name}.`;
    this.show();
    return true;
  }

  // Turns what has the ID id on or off for the project at once, with nothing to save.
  turn(id: string, on: boolean) {
    if (!this.projectNow) return;
    this.projectNow = { ...this.projectNow, picks: on ? [...this.projectNow.picks, id] : this.projectNow.picks.filter((each) => each !== id) };
    this.matchPicks(this.projectNow);
    this.settings?.pick([id], on);
    this.changes.notify();
  }

  // Copies what has the ID id to the project again.
  resync(id: string) {
    if (!this.projectNow) return;
    this.startCopy(id, this.projectNow, 0);
    this.changes.notify();
  }

  // Opens the Skills page in the form's place, which keeps what you filled in, or else drops it, as a
  // dialog that closes does.
  openSkillsPage(keepsForm: boolean) {
    if (!keepsForm) this.cancel();
    this.skillsPageOpen = true;
    this.changes.notify();
  }

  leaveSkillsPage() {
    this.skillsPageOpen = false;
    this.changes.notify();
  }

  // Adds skills on the Skills page, as Add skills does.
  addSkills() {
    this.libraryNow = SampleLibrary.SKILLS_ONLY;
    this.said = `Added ${PickWords.counts(this.libraryNow.items)}.`;
    this.changes.notify();
  }

  // Ends what's under way, once the demo is done with it.
  stop() {
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers.clear();
  }

  private show(draft?: ProjectDraft) {
    this.openForm = draft;
    this.changes.notify();
  }

  private draftOf(project: DemoProject) {
    return new ProjectDraft(this.draftIds.newId(), project, () => this.changes.notify());
  }

  private newDraftOf(project: DemoProject) {
    const picks = this.libraryNow.isEmpty() ? [] : (this.newProjectPicks ?? project.picks);
    return this.draftOf({ ...project, picks });
  }

  // Copies to project what it now has and lacks a copy of, and removes the copies of what it no
  // longer has.
  private matchPicks(project: DemoProject) {
    for (const id of [...this.copies.keys()]) if (!project.picks.includes(id)) this.copies.delete(id);
    project.picks.filter((id) => !this.copies.has(id)).forEach((id, index) => this.startCopy(id, project, index));
  }

  private startCopy(id: string, { host }: DemoProject, index: number) {
    if (host.offline) {
      this.copies.set(id, { ...this.copies.get(id), state: CopyStates.OFFLINE });
      return;
    }
    const copying: ProjectCopy = { state: CopyStates.SYNCING };
    this.copies.set(id, copying);
    const timer = window.setTimeout(
      () => {
        this.timers.delete(timer);
        // It was taken off meanwhile, or the project is another by now.
        if (this.copies.get(id) !== copying) return;
        this.copies.set(id, { state: CopyStates.SYNCED, syncedAt: Date.now() });
        if (this.worstState() !== CopyStates.SYNCING) this.said = 'Synced.';
        this.changes.notify();
      },
      (host.local ? DemoApp.LOCAL_TIME : DemoApp.REMOTE_TIME) + index * DemoApp.STAGGER,
    );
    this.timers.add(timer);
  }
}
