// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: git, run in the repository of a commit Claude made, as the side panel asks it
// about the commit: where it is on the web (see CommitPages in commit-row's
// lib/commit-pages/), and its whole message (see CommitMessages in commit-view's lib/).
import { spawn } from 'node:child_process';
import fs from 'node:fs';

export class RepositoryGit {
  // How long git may take to answer, in ms, before it's stopped: far longer than anything
  // the panel asks of it takes, and short enough that a stuck git never leaves the panel
  // waiting for good.
  private static readonly TIME_LIMIT_MS = 10_000;

  // The variables that would point git at another repository or index than the folder it
  // runs in, as a git hook, or a terminal the app was started from, can set.
  private static readonly REPOSITORY_VARIABLES = ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_PREFIX'];

  // The first of folders that's there, for git to look for a commit in, or undefined when
  // none is.
  static firstFolderThere(folders: string[]) {
    return folders.find((folder) => fs.existsSync(folder));
  }

  // Runs git with args in folder, without the variables that would point it elsewhere,
  // and resolves with what it printed, trimmed; or rejects when it fails, doesn't start,
  // or takes longer than its time limit, when it's stopped.
  static run(folder: string, args: string[]) {
    const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !RepositoryGit.REPOSITORY_VARIABLES.includes(name.toUpperCase())));
    return new Promise<string>((resolve, reject) => {
      const child = spawn('git', args, { cwd: folder, env, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, timeout: RepositoryGit.TIME_LIMIT_MS });
      let output = '';
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => (output += chunk));
      child.on('error', reject);
      child.on('close', (code) => (code === 0 ? resolve(output.trim()) : reject(new Error(`git ${args[0]} exited with code ${code}`))));
    });
  }
}
