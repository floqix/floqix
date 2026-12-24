import type { DemoSync, SyncState } from './demoSync';
import type { DemoSkill } from './interfaces/DemoSkill';
import type { SkillSync } from './interfaces/SkillSync';
import type { SyncTarget } from './interfaces/SyncTarget';

// What the demos say of where a skill is synced.
export class SyncWords {
  // A target's name: its host's, with the project's where the host has several.
  static target(target: SyncTarget) {
    return target.project ? `${target.host}, ${target.project}` : target.host;
  }

  // How a skill stands on a target, in full.
  static state(sync: SkillSync) {
    switch (sync.state) {
      case 'off':
        return 'Not synced';
      case 'synced':
        return `Synced ${sync.syncedAt ?? ''}`.trim();
      case 'syncing':
        return 'Syncing…';
      case 'waiting':
        return 'Offline, syncs when it reconnects';
      case 'failed':
        return "Couldn't sync";
    }
  }

  // Where a skill stands over all its targets, in a word or two, and the state that sets
  // its tone: what needs you first, then what's going on, then how many have it.
  static summary(sync: DemoSync, skill: DemoSkill): { state: SyncState; words: string } {
    const states = sync.targetsOf(skill).map((target) => sync.of(skill, target).state);
    const count = (state: SyncState) => states.filter((each) => each === state).length;
    if (states.length === 0) return { state: 'off', words: 'Local only' };
    if (count('failed') > 0) return { state: 'failed', words: `${count('failed')} of ${states.length} failed` };
    if (count('syncing') > 0) return { state: 'syncing', words: 'Syncing…' };
    if (count('waiting') > 0) return { state: 'waiting', words: `${count('synced')} of ${states.length} synced` };
    return { state: 'synced', words: `${states.length} synced` };
  }
}
