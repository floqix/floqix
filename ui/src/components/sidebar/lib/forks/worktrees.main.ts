// Runs in the main process (see the top of main.ts): the git worktrees that forked sessions
// work in, so that a fork and the session it came from never change each other's files.
// forks.main.ts beside this file answers the page with them. It needs nothing of
// Electron's, so the tests beside it can load it.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { MadeWorktree } from '../../../../lib/bridge.ts';
import { NameCandidates } from '../../../../lib/nameCandidates.main.ts';

// git exiting with a code other than 0 (code), saying why on stderr (message), or not
// starting at all (missing, when it isn't installed).
class GitError extends Error {
  code: number | null;
  missing: boolean;
  constructor(message: string, code: number | null, missing = false) {
    super(message);
    this.code = code;
    this.missing = missing;
  }
}

export class Worktrees {
  // What the page is told when a fork can't have a worktree.
  private static readonly NOT_A_REPOSITORY = 'Forking needs a Git repository.';
  private static readonly NO_GIT = "Forking needs Git, which the app couldn't find.";

  // Who the commit of a fork's files is by (see filesCommit): no one's own, as it's only
  // how the files get to the fork, and no branch keeps it.
  private static readonly IDENTITY = {
    GIT_AUTHOR_NAME: 'Floqix',
    GIT_AUTHOR_EMAIL: 'floqix@localhost',
    GIT_COMMITTER_NAME: 'Floqix',
    GIT_COMMITTER_EMAIL: 'floqix@localhost',
  };

  // The worktree folder of a fork (see make), from the folder its session worked in, which
  // can be one inside it: fork-<n> in a .claude/worktrees folder.
  private static readonly FORK_WORKTREE = /^(.*[\\/]\.claude[\\/]worktrees[\\/]fork-\d+)(?:[\\/].*)?$/;

  // Forks made one after another, so two at once never take the same name.
  private static making: Promise<unknown> = Promise.resolve();

  // Makes a worktree for a fork of the session that works in the folder source, with the
  // files in source's worktree as they are now, ignored ones aside (see filesCommit),
  // uncommitted in it as they were there, on a new branch from the same commit. It
  // resolves with the folder the fork works in, the same one as source in the new worktree
  // (folder), and source (from); or, when it can't, with what to say (error), such as when
  // source isn't in a git repository. The worktree goes beside Claude Code's own, as
  // fork-<n> (see freeName), in the repository's main checkout, even for a fork of a fork.
  static make(source: string): Promise<MadeWorktree> {
    const made = Worktrees.making.then(() => Worktrees.create(source));
    Worktrees.making = made.catch(() => {});
    return made;
  }

  // Removes the worktree of the fork that worked in folder, with any changes in it, as
  // its session is deleted, and then its branch, unless the branch has commits that
  // nothing else has (git branch -d). A folder that isn't in a fork's worktree, such as a
  // project's own, is left alone, and so is one that's no worktree of git's, whose .git
  // isn't a file. When git can't remove the worktree, as while a claude that's ending
  // still works in it, its folder is deleted, with a few retries, and git forgets it.
  static async remove(folder: string) {
    const root = Worktrees.FORK_WORKTREE.exec(path.resolve(folder))?.[1];
    if (!root) return;
    let gitEntry: fs.Stats | undefined;
    try {
      gitEntry = await fs.promises.stat(path.join(root, '.git'));
    } catch {
      // Gone already: git only has to forget it.
    }
    if (gitEntry && !gitEntry.isFile()) return;
    // The main checkout, as git has it while the worktree is there, or else as the
    // worktree's place in it says.
    const main = (gitEntry && (await Worktrees.mainCheckout(root).catch(() => undefined))) || Worktrees.checkoutHolding(root);
    if (gitEntry) await Worktrees.deleteWorktree(main, root);
    await Worktrees.git(main, ['worktree', 'prune']).catch(() => {});
    await Worktrees.git(main, ['branch', '--quiet', '-d', `worktree-${path.basename(root)}`]).catch(() => {});
  }

  // git's environment: the app's, without the variables that would point git at another
  // repository or index than the folder it runs in, as a git hook or a terminal can set.
  private static environment() {
    return Object.fromEntries(
      Object.entries(process.env).filter(
        ([name]) => !['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_PREFIX'].includes(name.toUpperCase()),
      ),
    );
  }

  // Runs git with args in the folder cwd, with env added to its environment, and resolves
  // with what it printed, trimmed, or rejects with a GitError, whose message is the first
  // line git gave as the reason, short enough for the Fork button's tooltip.
  private static git(cwd: string, args: string[], env: Record<string, string> = {}) {
    return new Promise<string>((resolve, reject) => {
      const child = spawn('git', args, { cwd, env: { ...Worktrees.environment(), ...env }, windowsHide: true });
      let output = '';
      let errors = '';
      child.stdout.setEncoding('utf8');
      child.stderr.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => (output += chunk));
      child.stderr.on('data', (chunk: string) => (errors += chunk));
      child.on('error', (error: NodeJS.ErrnoException) => reject(new GitError(error.message, null, error.code === 'ENOENT')));
      child.on('close', (code) => {
        if (code === 0) resolve(output.trim());
        else reject(new GitError(errors.trim().split(/\r?\n/)[0] || `git ${args[0]} exited with code ${code}`, code));
      });
    });
  }

  // The folder of the repository's main checkout, from the folder top of one of its
  // worktrees: the first that git lists. A repository with no checkout of its own (a bare
  // one) has none, and then it's top.
  private static async mainCheckout(top: string) {
    const [main] = (await Worktrees.git(top, ['worktree', 'list', '--porcelain'])).split(/\r?\n\r?\n/);
    const lines = main.split(/\r?\n/);
    const folder = lines.find((line) => line.startsWith('worktree '))?.slice('worktree '.length);
    return folder && !lines.includes('bare') ? path.resolve(folder) : top;
  }

  // Where forks' worktrees go: in the repository's main checkout, beside the worktrees
  // Claude Code makes for its own sessions (claude --worktree).
  private static worktreesFolder(main: string) {
    return path.join(main, '.claude', 'worktrees');
  }

  // The main checkout that the fork's worktree at root is in, by where it is: the folder
  // that holds the .claude/worktrees it's in (see worktreesFolder).
  private static checkoutHolding(root: string) {
    return path.dirname(path.dirname(path.dirname(root)));
  }

  // Removes the fork's worktree at root from the main checkout main, with any changes in
  // it. When git can't, as while a claude that's ending still works in it, its folder is
  // deleted, with a few retries, for git to forget it after.
  private static async deleteWorktree(main: string, root: string) {
    try {
      await Worktrees.git(main, ['worktree', 'remove', '--force', root]);
    } catch {
      await fs.promises.rm(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
    }
  }

  // Leaves the forks' worktrees out of the repository's files, as Claude Code leaves out
  // its own, unless something already does, such as the repository's .gitignore: through
  // the repository's own exclude file, which is never committed. Otherwise the session a
  // fork came from would see the fork's files as new files of its own, and so would the
  // next fork, which would take them in.
  private static async leaveOutWorktrees(main: string) {
    try {
      await Worktrees.git(main, ['check-ignore', '--quiet', '--no-index', '.claude/worktrees/fork-1']);
      return;
    } catch (error) {
      // 1 says the path isn't ignored; anything else is a failure.
      if (!(error instanceof GitError) || error.code !== 1) throw error;
    }
    const exclude = path.resolve(main, await Worktrees.git(main, ['rev-parse', '--git-path', 'info/exclude']));
    await fs.promises.mkdir(path.dirname(exclude), { recursive: true });
    await fs.promises.appendFile(exclude, '\n# Floqix: the worktrees of forked sessions\n/.claude/worktrees/\n');
  }

  // The commit the worktree at top is checked out at, or '' when its branch has none yet.
  private static async headOf(top: string) {
    try {
      return await Worktrees.git(top, ['rev-parse', '--verify', '--quiet', 'HEAD']);
    } catch {
      return '';
    }
  }

  // A commit of the files in the worktree at top as they are now, on top of head when
  // there is one: the files it has changed, added or deleted since, whether git has them
  // staged or not, included, and the ones its ignore rules leave out, such as
  // node_modules, left out. It's made through an index of its own, a copy of the
  // worktree's own, so the session's index, branch and stash stay as they are, and git
  // only reads the files that changed.
  private static async filesCommit(top: string, head: string) {
    const index = path.join(os.tmpdir(), `floqix-fork-${crypto.randomUUID()}.index`);
    try {
      const own = path.resolve(top, await Worktrees.git(top, ['rev-parse', '--git-path', 'index']));
      try {
        await fs.promises.copyFile(own, index);
      } catch {
        // A repository with nothing staged yet has no index: the copy starts empty.
      }
      const env = { GIT_INDEX_FILE: index };
      await Worktrees.git(top, ['add', '--all', '--', '.'], env);
      const tree = await Worktrees.git(top, ['write-tree'], env);
      // Unsigned even where commits are signed, as signing could stop to ask for a
      // passphrase that nobody is there to type.
      const parents = head ? ['-p', head] : [];
      return await Worktrees.git(top, ['commit-tree', '--no-gpg-sign', tree, ...parents, '-m', 'The files of a forked session'], Worktrees.IDENTITY);
    } finally {
      await fs.promises.rm(index, { force: true });
    }
  }

  // The first fork-<n> worktree folder in the main checkout main whose folder and branch
  // are both free: the branch is named worktree-fork-<n>, as Claude Code names the branches
  // of its own worktrees after them.
  private static async freeName(main: string) {
    const candidates = new NameCandidates((n) => `fork-${n}`);
    while (true) {
      const name = candidates.next();
      const folder = path.join(Worktrees.worktreesFolder(main), name);
      const branch = `worktree-${name}`;
      if (fs.existsSync(folder)) continue;
      try {
        await Worktrees.git(main, ['rev-parse', '--verify', '--quiet', `refs/heads/${branch}`]);
      } catch {
        return { folder, branch };
      }
    }
  }

  // Makes the worktree for make, once the forks before it are made.
  private static async create(source: string): Promise<MadeWorktree> {
    if (!fs.existsSync(source)) return { error: `The session's folder isn't there any more: ${source}` };
    let top: string;
    let prefix: string;
    try {
      top = path.resolve(await Worktrees.git(source, ['rev-parse', '--show-toplevel']));
      prefix = await Worktrees.git(source, ['rev-parse', '--show-prefix']);
    } catch (error) {
      return { error: error instanceof GitError && error.missing ? Worktrees.NO_GIT : Worktrees.NOT_A_REPOSITORY };
    }
    try {
      const main = await Worktrees.mainCheckout(top);
      await Worktrees.leaveOutWorktrees(main);
      const head = await Worktrees.headOf(top);
      const files = await Worktrees.filesCommit(top, head);
      const { folder, branch } = await Worktrees.freeName(main);
      await Worktrees.git(top, ['worktree', 'add', '--quiet', '-b', branch, folder, files]);
      // Back on the session's commit, the files stay as they were in it: uncommitted.
      if (head) await Worktrees.git(folder, ['reset', '--quiet', head]);
      // A session in a folder that git ignores, such as one in node_modules, has nothing of
      // it copied, so it can't be forked.
      const forked = path.resolve(folder, prefix);
      if (!fs.existsSync(forked)) {
        await Worktrees.remove(folder);
        return { error: "Forking needs the session's folder to be one that Git tracks, not one it ignores." };
      }
      return { folder: forked, from: source };
    } catch (error) {
      return { error: `Couldn't fork this session: ${(error as Error).message}` };
    }
  }
}
