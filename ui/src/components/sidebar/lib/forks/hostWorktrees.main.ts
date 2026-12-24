// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the git worktrees of sessions forked on a host, which the host server there
// makes and removes as the app asks it to, through the app's connection to the host, by the
// code that the app runs itself for the local machine (see Worktrees in
// host/src/worktrees/worktrees.ts).
import type { Host } from '../../../../lib/bridge.ts';
import type { HostConnection } from '../../../../lib/host-connection/hostConnection.main.ts';

export class HostWorktrees {
  // What a host server from before it made worktrees answers, which has been worded in two
  // ways.
  private static readonly NO_SUCH_METHOD = /^The host server has no (?:method|request) called /;

  // Has the host server that connection is to make a worktree for a fork of the session
  // that works in folder there, and resolves with what came of it (see Worktrees.make), or
  // rejects with why it couldn't, such as that the host is offline, or that its host server
  // is too old, with how to update it.
  static async make(connection: HostConnection, folder: string) {
    try {
      return await connection.request('makeWorktree', { folder });
    } catch (error) {
      if (!(error instanceof Error && HostWorktrees.NO_SUCH_METHOD.test(error.message))) throw error;
      throw new Error(HostWorktrees.tooOld(connection.host), { cause: error });
    }
  }

  // Has the host server that connection is to remove the worktree of the fork that worked
  // in folder there (see Worktrees.remove): once the app connects to it again, while the
  // host is offline.
  static async remove(connection: HostConnection, folder: string) {
    await connection.untilConnected();
    await connection.request('removeWorktree', { folder });
  }

  // Why the app can't fork a session on host, whose host server is too old for it, and what
  // to do about it. A container's is as old as the image the container was created from,
  // and an SSH host's as old as the app that set the host up last, unless Claude was at work
  // there then (see "On a Linux host" in host/CLAUDE.md).
  private static tooOld({ name, linux }: Host) {
    return linux
      ? `The host server on ${name} is too old to fork a session. To update it, restart Floqix, then add the host again from New project, at the same address.`
      : `The container ${name} is too old to fork a session. To update it, recreate it from the latest image.`;
  }
}
