// Runs in the main process (see the top of main.ts): the git worktrees of forked sessions,
// which the page asks for through window.forks (see preload.ts), made and removed by
// worktrees.main.ts beside this file.
import path from 'node:path';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { Worktrees } from './worktrees.main.ts';

export class Forks {
  // Answers the page from the moment main.ts imports this file.
  static {
    // A worktree for a fork of the session that works in folder: its project's, or a
    // fork's own, or null for a session in no project, which works where the app started.
    Bridge.handle('forks:make-worktree', (_event, folder) => {
      if (folder !== null && (typeof folder !== 'string' || !path.isAbsolute(folder))) {
        return { error: "The app couldn't tell which folder the session is in." };
      }
      return Worktrees.make(folder ?? process.cwd());
    });

    // Removes a deleted fork's worktree. Worktrees.remove leaves any folder that isn't a
    // fork's worktree alone.
    Bridge.handle('forks:remove-worktree', async (_event, folder) => {
      if (typeof folder !== 'string' || !path.isAbsolute(folder)) return;
      await Worktrees.remove(folder);
    });
  }
}
