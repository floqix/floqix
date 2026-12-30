import { ChangeNotifier } from '@/lib/changeNotifier';
import { CopyStates } from '../copy-state/copyStates';
import type { DemoScenario } from '../demo-scenario/demoScenario';
import type { SkillCopy } from '../interfaces/SkillCopy';
import { SampleSkills } from '../sample-skills/sampleSkills';
import { SyncSummary } from '../syncSummary';
import { SyncWords } from '../syncWords';

// The syncing that a demo shows, all of it simulated: each skill's copy in each project, as the
// demo's scenario starts them, resyncing them, which takes a moment, longer where a project isn't
// on the local machine, and an edit to a skill, which leaves its copies out of sync. The first
// resync to docs-site fails, so that every demo shows what that looks like. It touches no file.
export class DemoSync {
  // The project whose first resync fails.
  private static readonly FAILS_FIRST = 'docs-site';

  // How long a copy takes in ms, on the local machine and elsewhere, and how much longer each one
  // takes than the one before it, as they'd finish one after another.
  private static readonly LOCAL_TIME = 700;
  private static readonly REMOTE_TIME = 1900;
  private static readonly STAGGER = 260;

  // How long comparing takes, on the local machine and elsewhere.
  private static readonly LOCAL_CHECK = 500;
  private static readonly REMOTE_CHECK = 1200;

  private readonly changes = new ChangeNotifier();
  private readonly timers = new Set<number>();
  private readonly copies = new Map<string, SkillCopy[]>();
  // The skills whose resync to FAILS_FIRST has failed once.
  private readonly failedOnce = new Set<string>();
  private skillList = SampleSkills.all();
  private said = '';

  constructor(scenario: DemoScenario) {
    for (const skill of this.skillList) this.copies.set(skill.name, scenario.copiesOf(skill));
  }

  // Has the component that calls it drawn again after each change in sync.
  static useChanges(sync: DemoSync) {
    ChangeNotifier.useChanges(sync.changes);
  }

  skills() {
    return this.skillList;
  }

  // The skill called name, or the first where none is.
  skill(name: string) {
    return this.skillList.find((skill) => skill.name === name) ?? this.skillList[0];
  }

  copiesOf(skill: string) {
    return this.copies.get(skill) ?? [];
  }

  summaryOf(skill: string) {
    return new SyncSummary(this.copiesOf(skill));
  }

  // Whether anything is being copied or compared.
  busy() {
    return this.skillList.some((skill) => this.summaryOf(skill.name).busy());
  }

  // What the last resync came to, for screen readers.
  announcement() {
    return this.said;
  }

  // Copies skill again to the projects given, or to every one that needs it.
  resync(skill: string, projects?: string[]) {
    const due = this.summaryOf(skill)
      .due()
      .filter((copy) => !projects || projects.includes(copy.project.name));
    const names = due.map((copy) => copy.project.name);
    due.forEach((copy, index) => {
      this.put(skill, { ...copy, state: CopyStates.SYNCING });
      const time = copy.project.host.local ? DemoSync.LOCAL_TIME : DemoSync.REMOTE_TIME;
      this.after(time + index * DemoSync.STAGGER, () => this.finish(skill, copy, names));
    });
    this.changes.notify();
  }

  // Resyncs every skill that needs it, everywhere.
  resyncAll() {
    for (const skill of this.skillList) this.resync(skill.name);
  }

  // As if you had just edited skill's SKILL.md: every copy is compared again, and those that were
  // synced no longer are.
  edit(name: string) {
    this.skillList = this.skillList.map((skill) => (skill.name === name ? SampleSkills.edited(skill) : skill));
    for (const copy of this.copiesOf(name)) {
      if (copy.state === CopyStates.OFFLINE) continue;
      this.put(name, { ...copy, state: CopyStates.CHECKING });
      this.after(copy.project.host.local ? DemoSync.LOCAL_CHECK : DemoSync.REMOTE_CHECK, () =>
        this.put(name, { ...copy, state: copy.state === CopyStates.SYNCED ? CopyStates.OLDER : copy.state }),
      );
    }
    this.changes.notify();
  }

  // Ends everything that's under way, once the demo is done with it.
  stop() {
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers.clear();
  }

  // The end of one copy, and of its whole batch (names) once nothing in it is under way.
  private finish(skill: string, copy: SkillCopy, names: string[]) {
    const fails = copy.project.name === DemoSync.FAILS_FIRST && !this.failedOnce.has(skill);
    if (fails) {
      this.failedOnce.add(skill);
      this.put(skill, { ...copy, state: CopyStates.COULDNT_SYNC });
    } else {
      const { number } = this.skill(skill).versions[0];
      this.put(skill, { project: copy.project, state: CopyStates.SYNCED, version: number, syncedAt: Date.now() });
    }
    const batch = this.copiesOf(skill).filter((each) => names.includes(each.project.name));
    if (batch.some((each) => each.state.busy)) return;
    const [synced, failed] = [CopyStates.SYNCED, CopyStates.COULDNT_SYNC].map((state) => batch.filter((each) => each.state === state).map((each) => each.project.name));
    this.said = SyncWords.result(skill, synced, failed);
  }

  private put(skill: string, copy: SkillCopy) {
    this.copies.set(
      skill,
      this.copiesOf(skill).map((each) => (each.project.name === copy.project.name ? copy : each)),
    );
  }

  private after(time: number, change: () => void) {
    const timer = window.setTimeout(() => {
      this.timers.delete(timer);
      change();
      this.changes.notify();
    }, time);
    this.timers.add(timer);
  }
}
