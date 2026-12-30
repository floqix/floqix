import { useEffect, useState } from 'react';
import type { SkillCopy } from './interfaces/SkillCopy';
import { SyncSummary } from './syncSummary';

// Which copies a list of only those that need something shows: those, and the ones being resynced
// until a moment after the last of them is done, so that you see each get its check before the
// list lets them go, rather than having it shrink under you one line at a time.
export class ShownWhileResyncing {
  // How long they stay once all are done, in ms.
  private static readonly STAYS = 1400;

  static useShown(copies: SkillCopy[]) {
    const busy = new SyncSummary(copies).busy();
    const [batch, setBatch] = useState<string[]>([]);
    const needing = copies.filter((copy) => copy.state.needsResync || copy.state.busy).map((copy) => copy.project.name);
    const names = needing.join('\n');

    // Everything that needs something as a resync starts is in its batch until it's over.
    useEffect(() => {
      if (busy) setBatch((held) => [...new Set([...held, ...names.split('\n')])]);
    }, [busy, names]);

    useEffect(() => {
      if (busy || batch.length === 0) return;
      const timer = window.setTimeout(() => setBatch([]), ShownWhileResyncing.STAYS);
      return () => window.clearTimeout(timer);
    }, [busy, batch]);

    return copies.filter((copy) => needing.includes(copy.project.name) || batch.includes(copy.project.name));
  }
}
