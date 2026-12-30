// The commit that takes the files of a session's worktree, as they are now, to its fork's.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Git } from '../git/git.ts';

export class FilesCommit {
  // Who the commit of a fork's files is by (see make): no one's own, as it's only
  // how the files get to the fork, and no branch keeps it.
  private static readonly IDENTITY = {
    GIT_AUTHOR_NAME: 'Floqix',
    GIT_AUTHOR_EMAIL: 'floqix@localhost',
    GIT_COMMITTER_NAME: 'Floqix',
    GIT_COMMITTER_EMAIL: 'floqix@localhost',
  };

  // Makes a commit of the files in the worktree at top as they are now, on top of head when
  // there is one: the files it has changed, added or deleted since, whether git has them
  // staged or not, included, and the ones its ignore rules leave out, such as
  // node_modules, left out. It's made through an index of its own, a copy of the
  // worktree's own, so the session's index, branch and stash stay as they are, and git
  // only reads the files that changed.
  static async make(top: string, head: string) {
    const index = path.join(os.tmpdir(), `floqix-fork-${crypto.randomUUID()}.index`);
    try {
      const own = path.resolve(top, await Git.run(top, ['rev-parse', '--git-path', 'index']));
      try {
        await fs.promises.copyFile(own, index);
      } catch {
        // A repository with nothing staged yet has no index: the copy starts empty.
      }
      const env = { GIT_INDEX_FILE: index };
      await Git.run(top, ['add', '--all', '--', '.'], env);
      const tree = await Git.run(top, ['write-tree'], env);
      // Unsigned even where commits are signed, as signing could stop to ask for a
      // passphrase that nobody is there to type.
      const parents = head ? ['-p', head] : [];
      return await Git.run(top, ['commit-tree', '--no-gpg-sign', tree, ...parents, '-m', 'The files of a forked session'], FilesCommit.IDENTITY);
    } finally {
      await fs.promises.rm(index, { force: true });
    }
  }
}
