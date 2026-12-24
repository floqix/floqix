import { spawnSync } from 'node:child_process';

// The git repositories the tests make for a project's folder, so that a fork of a session
// in it gets a worktree, or a commit in it can be opened on the web (see
// AppFolders.repository and AppFolders.push).
export class GitRepository {
  // Makes folder a git repository, on main, with everything in it committed.
  static create(folder: string) {
    GitRepository.git(folder, 'init', '--quiet', '--initial-branch=main');
    GitRepository.git(folder, 'add', '--all');
    GitRepository.git(folder, 'commit', '--quiet', '--message', 'Start');
  }

  // Gives the repository in folder a remote, origin, at url, whose remote-tracking branch
  // main is at its latest commit, as pushing it leaves it, with no server to push to.
  // Gives the commit's full hash.
  static push(folder: string, url: string) {
    GitRepository.git(folder, 'remote', 'add', 'origin', url);
    GitRepository.git(folder, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    return GitRepository.git(folder, 'rev-parse', 'HEAD');
  }

  // Runs git with args in folder, signed as no one, so it needs nothing of git's settings
  // on this machine, and gives what it printed, trimmed. It throws when git fails.
  private static git(folder: string, ...args: string[]) {
    const run = spawnSync('git', ['-c', 'user.name=e2e', '-c', 'user.email=e2e@example.com', ...args], { cwd: folder, encoding: 'utf8' });
    if (run.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${run.stderr}`);
    return run.stdout.trim();
  }
}
