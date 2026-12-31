import type { CheckedCopy } from '../../../../lib/bridge.ts';
import { ChangeNotifier } from '../../../../lib/changeNotifier.ts';
import { CopyStates } from '../../../../lib/copy-state/copyStates.ts';
import type { CopyBridge } from './interfaces/CopyBridge.ts';

// The copies in your projects' .floqix folders, as the main process last said of each, and which
// of them are being synced, for ProjectCopies to show. It asks about the copies that it's told to
// follow, again whenever it's told to check them again, and about a project's each time Floqix has
// copied there by itself. What it was told last stays until the next answer comes, so nothing
// flickers meanwhile.
//
// The main process does one thing at a time in each project (see ProjectFloqixFolder), so its
// answers for a project come in the order they were asked for, and the last to come is the latest.
// A resync has to wait for the checks asked for before it, each of which reads all the copies there,
// so only one is asked for at a time (see check).
export class CheckedCopies {
  // Why a copy couldn't be synced when the main process didn't say, as when the request failed.
  private static readonly UNSAID_PROBLEM = "Floqix couldn't copy it.";

  private readonly bridge: CopyBridge;
  private readonly changes = new ChangeNotifier();
  // What was last said of each copy, and which are being synced, by keyOf.
  private readonly said = new Map<string, CheckedCopy>();
  private readonly syncing = new Set<string>();
  // What it follows: the copies of what has its ID in ids, in the projects with projectIds.
  private followed: { ids: string[]; projectIds: number[] } = { ids: [], projectIds: [] };
  // The projects, by their IDs, whose copies are being checked, and those of them to check once
  // more after that.
  private readonly checking = new Set<number>();
  private readonly dueAgain = new Set<number>();

  constructor(bridge: CopyBridge) {
    this.bridge = bridge;
  }

  // Has the component that calls it drawn again after each change in copies.
  static useChanges(copies: CheckedCopies) {
    ChangeNotifier.useChanges(copies.changes);
  }

  // Asks how the copies are of what has its ID in ids, in each of the projects with projectIds, and
  // again of a project once Floqix has copied there, until the function this gives is called.
  follow(ids: string[], projectIds: number[]) {
    this.followed = { ids, projectIds };
    this.checkAgain();
    const stopListening = this.bridge.onCopied((projectId) => {
      if (projectIds.includes(projectId)) void this.check(projectId);
    });
    return () => {
      stopListening();
      this.dueAgain.clear();
    };
  }

  // Asks again how every copy that it follows is, as you may have changed one, or what it's a copy
  // of, in another window.
  readonly checkAgain = () => {
    for (const projectId of this.followed.projectIds) void this.check(projectId);
  };

  // What was last said of the copy of what has the ID id in the project with the ID projectId, or
  // undefined before that's known.
  lastSaid(id: string, projectId: number) {
    return this.said.get(CheckedCopies.keyOf(id, projectId));
  }

  // Whether that copy is being synced.
  isSyncing(id: string, projectId: number) {
    return this.syncing.has(CheckedCopies.keyOf(id, projectId));
  }

  // Copies what has the ID id again to each of the projects with projectIds, all at once, and
  // resolves once that has been tried in every one of them.
  async resync(id: string, projectIds: number[]) {
    for (const projectId of projectIds) this.syncing.add(CheckedCopies.keyOf(id, projectId));
    this.changes.notify();
    await Promise.all(projectIds.map((projectId) => this.resyncIn(id, projectId)));
  }

  private async resyncIn(id: string, projectId: number) {
    const key = CheckedCopies.keyOf(id, projectId);
    try {
      this.said.set(key, await this.bridge.resyncCopy(id, projectId));
    } catch (error) {
      console.error("Couldn't resync a copy:", error);
      this.said.set(key, { ...this.said.get(key), id, state: CopyStates.FAILED.text, problem: CheckedCopies.UNSAID_PROBLEM });
    }
    this.syncing.delete(key);
    this.changes.notify();
  }

  // Checks the copies in the project with the ID projectId. While they're being checked already,
  // they're checked once more after that, however often it's asked for meanwhile, as something may
  // have changed since the check began.
  private async check(projectId: number) {
    if (this.checking.has(projectId)) {
      this.dueAgain.add(projectId);
      return;
    }
    this.checking.add(projectId);
    await this.ask(projectId);
    this.checking.delete(projectId);
    if (this.dueAgain.delete(projectId)) await this.check(projectId);
  }

  // An answer says nothing of what's off in the project, which has no copy there. So what was said of
  // it before is dropped: once you turn it on again, nothing is known of it until there's one.
  private async ask(projectId: number) {
    const { ids } = this.followed;
    if (ids.length === 0) return;
    try {
      const copies = await this.bridge.checkCopies(ids, projectId);
      for (const id of ids) this.said.delete(CheckedCopies.keyOf(id, projectId));
      for (const copy of copies) this.said.set(CheckedCopies.keyOf(copy.id, projectId), copy);
      this.changes.notify();
    } catch (error) {
      console.error("Couldn't check a project's copies:", error);
    }
  }

  private static keyOf(id: string, projectId: number) {
    return `${projectId}/${id}`;
  }
}
