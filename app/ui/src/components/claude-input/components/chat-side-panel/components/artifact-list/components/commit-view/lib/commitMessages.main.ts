// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the whole message of a commit Claude made, as git keeps it in the commit's
// repository, for the commit's own view in the chat's side panel (see CommitView.main.ts).
// Claude reports only the message's first line, its title, so the rest comes from git.
import type { CommitMessageResult } from '../../../../../../../../../lib/bridge.ts';
import { RepositoryGit } from '../../../lib/repositoryGit.main.ts';

export class CommitMessages {
  // The whole message of the commit whose hash is sha, in full or abbreviated, as git
  // keeps it in the first of folders that's there (see CommitMessageResult), without the
  // blank lines git ends it with; not found when no folder is there, or when git can't
  // find the commit, isn't installed or takes too long (see RepositoryGit).
  static async read(sha: string, folders: string[]): Promise<CommitMessageResult> {
    const folder = RepositoryGit.firstFolderThere(folders);
    if (!folder) return { unavailable: 'not-found' };
    try {
      return { message: await RepositoryGit.run(folder, ['log', '-1', '--no-show-signature', '--format=%B', `${sha}^{commit}`, '--']) };
    } catch {
      return { unavailable: 'not-found' };
    }
  }
}
