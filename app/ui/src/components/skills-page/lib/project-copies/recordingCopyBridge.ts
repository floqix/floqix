import type { CheckedCopy } from '../../../../lib/bridge.ts';
import { CopyStates } from '../../../../lib/copy-state/copyStates.ts';
import type { CopyBridge } from './interfaces/CopyBridge.ts';

// The main process, as the tests of this folder have a CheckedCopies ask it: it copies
// nothing, but records what it's asked, and answers with what the test says of each copy.
export class RecordingCopyBridge implements CopyBridge {
  // When a copy that it's asked to resync was synced, as it says.
  static readonly RESYNCED_AT = 2000;

  // What it was asked, in order, such as "check project 1: skills/deploy".
  readonly asked: string[] = [];
  // The projects whose copies it can't say anything of, by their IDs, as when a request fails.
  readonly broken = new Set<number>();
  // Why a resync fails in each project where it does, by the project's ID.
  readonly failing = new Map<number, string>();

  private readonly copies = new Map<number, CheckedCopy[]>();
  private listener?: (projectId: number) => void;

  // Has it say this of the copies in the project with the ID projectId from now on.
  has(projectId: number, ...copies: CheckedCopy[]) {
    this.copies.set(projectId, copies);
  }

  async checkCopies(ids: string[], projectId: number) {
    this.asked.push(`check project ${projectId}: ${ids.join(', ')}`);
    if (this.broken.has(projectId)) throw new Error('Nobody answered.');
    return (this.copies.get(projectId) ?? []).filter(({ id }) => ids.includes(id));
  }

  async resyncCopy(id: string, projectId: number): Promise<CheckedCopy> {
    this.asked.push(`resync project ${projectId}: ${id}`);
    if (this.broken.has(projectId)) throw new Error('Nobody answered.');
    const problem = this.failing.get(projectId);
    if (problem !== undefined) return { id, state: CopyStates.FAILED.text, problem };
    return { id, state: CopyStates.SYNCED.text, syncedAt: RecordingCopyBridge.RESYNCED_AT };
  }

  onCopied(listener: (projectId: number) => void) {
    this.listener = listener;
    return () => {
      this.listener = undefined;
    };
  }

  // Says that Floqix has copied to the project with the ID projectId by itself.
  tellCopied(projectId: number) {
    this.listener?.(projectId);
  }
}
