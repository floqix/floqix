// Runs in the main process (see the top of main.ts): the git worktrees of forked sessions,
// which the page asks for through window.forks (see preload.ts), made and removed by the
// host server's own code (Worktrees), which the app runs here for the local machine, so a
// session forks here as it does on a host.
import path from 'node:path';
import { Worktrees } from '../../../../../../host/src/worktrees/worktrees.ts';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';

export class Forks {
  // Answers the page from the moment main.ts imports this file.
  static {
    // A worktree for a fork of the session that works in folder: its project's, or a
    // fork's own, or null for a session in no project, which works where the app started.
    // Or none, when that isn't in a git repository, or why it couldn't be made.
    Bridge.handle('forks:make-worktree', async (_event, folder) => {
      if (folder !== null && (typeof folder !== 'string' || !path.isAbsolute(folder))) {
        return { error: "The app couldn't tell which folder the session is in." };
      }
      try {
        return await Worktrees.make(folder ?? process.cwd());
      } catch (error) {
        return { error: error instanceof Error ? error.message : String(error) };
      }
    });

    // Removes a deleted fork's worktree. Worktrees.remove leaves any folder that isn't a
    // fork's worktree alone.
    Bridge.handle('forks:remove-worktree', async (_event, folder) => {
      if (typeof folder !== 'string' || !path.isAbsolute(folder)) return;
      await Worktrees.remove(folder);
    });
  }
}
