// Runs in the main process (see the top of main.ts): the git worktrees of forked sessions,
// which the page asks for through window.forks (see preload.ts), made and removed on the
// machine the session runs on: on a host by its host server (see HostWorktrees), and on the
// local machine by the same code, which the app runs itself (Worktrees), so a session forks
// the same way wherever it runs.
import path from 'node:path';
import { Worktrees } from '../../../../../../host/src/worktrees/worktrees.ts';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { HostConnections } from '../../../../lib/host-connections/hostConnections.main.ts';
import { HostWorktrees } from './hostWorktrees.main.ts';

export class Forks {
  // Answers the page from the moment main.ts imports this file.
  static {
    // A worktree for a fork of the session that works in folder: its project's, or a
    // fork's own, or null for a session in no project, which works where the app started.
    // The folder is on the host whose ID is hostId, or without one, on the local machine.
    // Or no worktree, when the folder isn't in a git repository, or why it couldn't be made.
    Bridge.handle('forks:make-worktree', async (_event, folder, hostId) => {
      if (folder !== null && (typeof folder !== 'string' || !path.isAbsolute(folder))) {
        return { error: "The app couldn't tell which folder the session is in." };
      }
      const source = folder ?? process.cwd();
      try {
        return await (hostId === undefined ? Worktrees.make(source) : HostWorktrees.make(Forks.connectionTo(hostId), source));
      } catch (error) {
        return { error: error instanceof Error ? error.message : String(error) };
      }
    });

    // Removes a deleted fork's worktree, on the host whose ID is hostId, or without one, on
    // the local machine. Worktrees.remove leaves any folder that isn't a fork's worktree
    // alone.
    Bridge.handle('forks:remove-worktree', async (_event, folder, hostId) => {
      if (typeof folder !== 'string' || !path.isAbsolute(folder)) return;
      await (hostId === undefined ? Worktrees.remove(folder) : HostWorktrees.remove(Forks.connectionTo(hostId), folder));
    });
  }

  // The app's connection to the host whose ID is hostId. It throws for a host that the app
  // has none to, such as one added before the app kept how to reach it.
  private static connectionTo(hostId: number) {
    const connection = HostConnections.of(hostId);
    if (!connection) throw new Error("The app can't reach the container or host this session is on.");
    return connection;
  }
}
