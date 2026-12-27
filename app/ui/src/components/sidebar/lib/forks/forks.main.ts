// Runs in the main process (see the top of main.ts): the git worktrees of forked sessions,
// which the page asks for through window.forks (see preload.ts), made and removed on the
// machine the session runs on: on a host by its host server (see HostClient), and on the
// local machine by the same code, which the app runs itself (Worktrees), so a session forks
// the same way wherever it runs.
import path from 'node:path';
import { Worktrees } from '../../../../../../host/src/worktrees/worktrees.ts';
import type { MadeWorktree } from '../../../../lib/bridge.ts';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';

export class Forks {
  // Answers the page from the moment main.ts imports this file.
  static {
    // A worktree for a fork of the session that works in folder: its project's, or a
    // fork's own, or left out for a session in no project, which works where the app started.
    // The folder is on the host whose ID is hostId, or without one, on the local machine.
    // Or no worktree, when the folder isn't in a git repository, or why it couldn't be made.
    Bridge.handle('forks:make-worktree', async (_event, folder, hostId) => {
      if (folder !== undefined && (typeof folder !== 'string' || !path.isAbsolute(folder))) {
        return { error: "The app couldn't tell which folder the session is in." };
      }
      const source = folder ?? process.cwd();
      try {
        if (hostId !== undefined) return await Forks.clientOf(hostId).makeWorktree(source);
        // Worktrees makes a worktree, or none, as MadeWorktree has it.
        return (await Worktrees.make(source)) as MadeWorktree;
      } catch (error) {
        return { error: error instanceof Error ? error.message : String(error) };
      }
    });

    // Removes a deleted fork's worktree, on the host whose ID is hostId, or without one, on
    // the local machine. Worktrees.remove leaves any folder that isn't a fork's worktree
    // alone.
    Bridge.handle('forks:remove-worktree', async (_event, folder, hostId) => {
      if (typeof folder !== 'string' || !path.isAbsolute(folder)) return;
      await (hostId === undefined ? Worktrees.remove(folder) : Forks.clientOf(hostId).removeWorktree(folder));
    });
  }

  // The app's client of the host whose ID is hostId. It throws for a host that the app has
  // none of, such as one added before the app kept how to reach it.
  private static clientOf(hostId: number) {
    const client = HostClients.of(hostId);
    if (!client) throw new Error("The app can't reach the container or host this session is on.");
    return client;
  }
}
