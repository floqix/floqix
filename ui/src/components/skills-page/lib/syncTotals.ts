// Where a skill stands over all the containers and hosts it's synced to, in a word or two,
// for the end of its row on the Skills page (see SyncSummary). Its tests run it in Node,
// which finds our files by their paths, with .ts.
import type { SkillSyncState } from '../../../lib/bridge.ts';

export class SyncTotals {
  // The words for states, how the skill stands on each, and the state that sets their tone,
  // which is none for a skill that's synced nowhere: what needs you comes first, then
  // what's going on, then how many have it.
  static of(states: SkillSyncState[]): { state?: SkillSyncState; words: string } {
    const count = (state: SkillSyncState) => states.filter((each) => each === state).length;
    if (states.length === 0) return { words: 'Local only' };
    if (count('failed') > 0) return { state: 'failed', words: `${count('failed')} of ${states.length} failed` };
    if (count('syncing') > 0) return { state: 'syncing', words: 'Syncing…' };
    if (count('waiting') > 0) return { state: 'waiting', words: `${count('synced')} of ${states.length} synced` };
    return { state: 'synced', words: `${states.length} synced` };
  }
}
