// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: git, run in the repository of a commit Claude made, for CommitPages and
// CommitMessages, which ask it about the commit.
import fs from 'node:fs';
import { Git } from '../../../../../../../../../../host/src/git/git.ts';

export class RepositoryGit {
  // How long git may take to answer, in ms, before it's stopped: far longer than anything
  // the panel asks of it takes, and short enough that a stuck git never leaves the panel
  // waiting for good.
  private static readonly TIME_LIMIT_MS = 10_000;

  // The first of folders that's there, for git to look for a commit in, or undefined when
  // none is.
  static firstFolderThere(folders: string[]) {
    return folders.find((folder) => fs.existsSync(folder));
  }

  // Runs git with args in folder, and resolves with what it printed, trimmed; or rejects
  // when it fails, doesn't start, or takes longer than its time limit, when it's stopped.
  static run(folder: string, args: string[]) {
    return Git.run(folder, args, {}, RepositoryGit.TIME_LIMIT_MS);
  }
}
