// The git worktrees that forks work in, each made and removed on the machine its fork runs
// on: the host whose ID is hostId, or the local machine when that's undefined.
import type { Tab } from '@/lib/bridge';

export class ForkWorktrees {
  // Makes a worktree with the files of folder as they are now, when it's in a git
  // repository (see Worktrees.make in app/host/src/worktrees/worktrees.ts).
  static make(folder?: string, hostId?: number) {
    return window.forks.makeWorktree(folder ?? null, hostId);
  }

  // Removes the worktree of a fork that worked in folder, with any changes in it (see
  // Worktrees.remove in app/host/src/worktrees/worktrees.ts).
  static remove(folder: string, hostId?: number) {
    window.forks.removeWorktree(folder, hostId).catch((error: unknown) => console.error("Couldn't remove a fork's worktree:", error));
  }

  // The forks among gone, the tabs being deleted, whose worktrees go with them. A tab without
  // a worktree has no folder of its own, and works in its project's, which stays. A worktree
  // stays while another tab of tabs works in it, as a fork of a fork does when git ignores the
  // folder that they work in there (see Sessions.forkTab).
  static unusedOf(gone: Tab[], tabs: Tab[]) {
    return gone.filter(({ folder, projectId }) => folder !== undefined && !tabs.some((each) => !gone.includes(each) && each.projectId === projectId && each.folder === folder));
  }

  // Removes the worktree of the fork in tab, if it has one, on the host whose ID is hostId,
  // or the local machine when that's undefined.
  static removeOf(tab: Tab, hostId?: number) {
    if (tab.folder !== undefined) ForkWorktrees.remove(tab.folder, hostId);
  }
}
