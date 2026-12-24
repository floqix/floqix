import { spawnSync } from 'node:child_process';

// The git repositories the tests make for a project's folder, so that a fork of a session
// in it gets a worktree, or a commit in it can be read, or opened on the web (see
// AppFolders.repository and AppFolders.push).
export class GitRepository {
  // When each commit is made, so that one of the same files, with the same message, has
  // the same hash in every run, and a screenshot can show it.
  private static readonly DATE = '2026-12-01T09:41:00Z';

  // Makes folder a git repository, on main, with everything in it committed, with message
  // as the commit's.
  static create(folder: string, message: string) {
    GitRepository.git(folder, 'init', '--quiet', '--initial-branch=main');
    GitRepository.git(folder, 'add', '--all');
    GitRepository.git(folder, 'commit', '--quiet', '--message', message);
  }

  // The full hash of the latest commit of the repository in folder.
  static latestCommit(folder: string) {
    return GitRepository.git(folder, 'rev-parse', 'HEAD');
  }

  // Gives the repository in folder a remote, origin, at url, whose remote-tracking branch
  // main is at its latest commit, as pushing it leaves it, with no server to push to.
  // Gives the commit's full hash.
  static push(folder: string, url: string) {
    GitRepository.git(folder, 'remote', 'add', 'origin', url);
    GitRepository.git(folder, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    return GitRepository.latestCommit(folder);
  }

  // Runs git with args in folder, with an author of its own and no signature, so what it
  // makes depends on nothing in git's settings on this machine, and gives what it printed,
  // trimmed. It throws when git fails.
  private static git(folder: string, ...args: string[]) {
    const settings = ['user.name=e2e', 'user.email=e2e@example.com', 'commit.gpgSign=false'].flatMap((setting) => ['-c', setting]);
    const env = { ...process.env, GIT_AUTHOR_DATE: GitRepository.DATE, GIT_COMMITTER_DATE: GitRepository.DATE };
    const run = spawnSync('git', [...settings, ...args], { cwd: folder, encoding: 'utf8', env });
    if (run.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${run.stderr}`);
    return run.stdout.trim();
  }
}
