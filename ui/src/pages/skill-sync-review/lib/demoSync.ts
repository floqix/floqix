import { useEffect, useState, useSyncExternalStore } from 'react';
import type { DemoSkill } from './interfaces/DemoSkill';
import type { SkillSync } from './interfaces/SkillSync';
import type { SyncTarget } from './interfaces/SyncTarget';

// How a skill stands on a target: not to be synced there (off), there as it is on the local
// machine (synced), being copied (syncing), to be copied once the host is back (waiting),
// or not copied, as something went wrong (failed).
export type SyncState = 'off' | 'synced' | 'syncing' | 'waiting' | 'failed';

// What a demo shows at one moment. Each change makes a new one, so React tells one from the
// next.
type DemoNow = { targets: SyncTarget[]; syncs: Record<string, SkillSync> };

// The skills of one demo, and where each is synced. Turning a target on copies the skill
// there in a moment, or once its host is back. Nothing is copied or saved: Start over puts
// the demo back as it began.
//
// Each demo has one, made by useDemoSync, which draws the demo again as it changes.
export class DemoSync {
  // The folder that the skills are synced into, at the root of a project's folder.
  static readonly FOLDER = 'floqix_skill_sync';

  static readonly SKILLS: DemoSkill[] = [
    { name: 'add-a-unit', description: 'Adds a unit of measure to pantry, such as pinch or quart, with its names and size.' },
    { name: 'explain-codebase', description: 'Gives a short tour of the codebase, its entry points and its modules.' },
    { name: 'release-notes', description: 'Writes release notes from the commits since the last tag.' },
    { name: 'review-branch', description: "Reviews the current branch's changes for bugs, missing tests and unclear names." },
    { name: 'write-tests', description: 'Adds tests for a change, covering the edge cases it touches.' },
  ];

  private static readonly SYNC_MS = 1400;

  private static readonly TARGETS: SyncTarget[] = [
    { id: 'build', host: 'build-box', kind: 'container', folder: '/workspace' },
    { id: 'pantry', host: 'dev-server', kind: 'host', project: 'pantry', folder: '/home/dev/pantry' },
    { id: 'shop', host: 'dev-server', kind: 'host', project: 'storefront', folder: '/srv/storefront' },
    { id: 'gpu', host: 'gpu-box', kind: 'container', folder: '/workspace', offline: true },
  ];

  private now: DemoNow = DemoSync.firstState();
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly listeners = new Set<() => void>();

  // The syncs of the demo that calls it, made once for it.
  static useDemoSync() {
    const [sync] = useState(() => new DemoSync());
    useSyncExternalStore(sync.subscribe, sync.snapshot);
    useEffect(() => sync.stop, [sync]);
    return sync;
  }

  private static key(skill: string, target: string) {
    return `${skill} ${target}`;
  }

  private static firstState(): DemoNow {
    const synced: SkillSync = { state: 'synced', syncedAt: '2h ago' };
    return {
      targets: DemoSync.TARGETS,
      syncs: {
        [DemoSync.key('explain-codebase', 'build')]: synced,
        [DemoSync.key('explain-codebase', 'pantry')]: synced,
        [DemoSync.key('explain-codebase', 'shop')]: synced,
        [DemoSync.key('release-notes', 'build')]: synced,
        [DemoSync.key('review-branch', 'build')]: synced,
        [DemoSync.key('review-branch', 'gpu')]: { state: 'waiting', syncedAt: 'yesterday' },
        [DemoSync.key('write-tests', 'build')]: synced,
        [DemoSync.key('write-tests', 'pantry')]: synced,
        [DemoSync.key('write-tests', 'shop')]: { state: 'failed', problem: "The user dev can't write in /srv/storefront." },
      },
    };
  }

  targets() {
    return this.now.targets;
  }

  // How skill stands on target.
  of(skill: DemoSkill, target: SyncTarget): SkillSync {
    return this.now.syncs[DemoSync.key(skill.name, target.id)] ?? { state: 'off' };
  }

  // The targets that skill is to be on.
  targetsOf(skill: DemoSkill) {
    return this.now.targets.filter((target) => this.of(skill, target).state !== 'off');
  }

  // Has skill on target from now on, or no longer.
  turn(skill: DemoSkill, target: SyncTarget, on: boolean) {
    if (on) this.copy(skill, target);
    else this.set(skill, target, { state: 'off' });
  }

  // Copies skill to target: in a moment, or once its host is back.
  copy(skill: DemoSkill, target: SyncTarget) {
    const { syncedAt } = this.of(skill, target);
    if (target.offline) return this.set(skill, target, { state: 'waiting', syncedAt });
    this.set(skill, target, { state: 'syncing', syncedAt });
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      if (this.of(skill, target).state === 'syncing') this.set(skill, target, { state: 'synced', syncedAt: 'just now' });
    }, DemoSync.SYNC_MS);
    this.timers.add(timer);
  }

  // Changes skill on the local machine, which copies it again wherever it's synced.
  readonly edit = (skill: DemoSkill) => {
    for (const target of this.targetsOf(skill)) this.copy(skill, target);
  };

  // Brings every offline host back, which copies what waited for it.
  readonly reconnect = () => {
    this.change({ ...this.now, targets: this.now.targets.map((target) => ({ ...target, offline: false })) });
    for (const target of this.now.targets) {
      for (const skill of DemoSync.SKILLS) if (this.of(skill, target).state === 'waiting') this.copy(skill, target);
    }
  };

  readonly startOver = () => {
    this.stop();
    this.change(DemoSync.firstState());
  };

  private readonly stop = () => {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
  };

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private readonly snapshot = () => this.now;

  private set(skill: DemoSkill, target: SyncTarget, sync: SkillSync) {
    this.change({ ...this.now, syncs: { ...this.now.syncs, [DemoSync.key(skill.name, target.id)]: sync } });
  }

  private change(next: DemoNow) {
    this.now = next;
    for (const listener of this.listeners) listener();
  }
}
