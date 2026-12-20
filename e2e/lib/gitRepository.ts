import { spawnSync } from 'node:child_process';

// The git repositories the tests make for a project's folder, so a session in it can be
// forked (see AppFolders.repository).
export class GitRepository {
  // Makes folder a git repository, on main, with everything in it committed.
  static create(folder: string) {
    GitRepository.git(folder, 'init', '--quiet', '--initial-branch=main');
    GitRepository.git(folder, 'add', '--all');
    GitRepository.git(folder, 'commit', '--quiet', '--message', 'Start');
  }

  // Runs git with args in folder, signed as no one, so it needs nothing of git's settings
  // on this computer, and throws when it fails.
  private static git(folder: string, ...args: string[]) {
    const run = spawnSync('git', ['-c', 'user.name=e2e', '-c', 'user.email=e2e@example.com', ...args], { cwd: folder, encoding: 'utf8' });
    if (run.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${run.stderr}`);
  }
}
