// The git worktrees that forked sessions work in, so that a fork and the session it came
// from never change each other's files. A session whose folder isn't in a git repository
// forks without one, and the fork works in that folder too (see make).
//
// They're made where the session's folder is, by this one file, so a session forks the same
// way wherever it runs: the host server makes them on a host, as the app asks (makeWorktree
// in Requests), and the app makes them on the local machine itself, as it runs this file
// too (see forks.main.ts in ui/src/components/sidebar/lib/forks/). So its messages, which
// Fork's tooltip shows, don't say where.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Refusal } from '../refusal.ts';
import { ForkNames } from './forkNames.ts';

// The worktree made for a fork: the folder the fork works in (folder), its copy of the one
// its session works in (from); or neither, for a session whose folder isn't in a git
// repository, whose fork works in that folder too.
export type MadeWorktree = { folder: string; from: string } | { folder?: undefined; from?: undefined };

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
  // What git says of a folder that's in no worktree: in no repository, whether it has looked
  // up to the root or up to where the folder's file system is mounted, or in one with no
  // files checked out there, such as a bare one. It says something else of a repository that
  // it finds but can't use, such as another user's.
  private static readonly IN_NO_WORKTREE = /not a git repository \(or any|must be run in a work tree/i;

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
  // (folder), and source (from); or with neither, having made nothing, when source isn't in
  // a git repository (see worktreeOf); or rejects with why it couldn't make one. The
  // worktree goes beside Claude Code's own, as fork-<n> (see freeName), in the repository's
  // main checkout, even for a fork of a fork.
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

  // git's environment: that of the program running this, without the variables that would
  // point git at another repository or index than the folder it runs in, as a git hook or a
  // terminal can set.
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

  // The worktree that the folder source is in, the main checkout or another, by its folder
  // (top), with source's path in it (prefix, '' for top itself). Undefined when git keeps
  // nothing of source for another worktree to have: source is in none (see IN_NO_WORKTREE),
  // or git ignores it, such as a folder in node_modules. Rejects when source is in a
  // repository that git can't use, or that there's no git to use, as its fork is to have a
  // worktree, not work in source.
  private static async worktreeOf(source: string) {
    let found: string;
    try {
      // In English, whatever the user's language, for IN_NO_WORKTREE to match.
      found = await Worktrees.git(source, ['rev-parse', '--show-toplevel', '--show-prefix'], { LC_ALL: 'C' });
    } catch (error) {
      if (!(error instanceof GitError)) throw error;
      if (Worktrees.IN_NO_WORKTREE.test(error.message)) return undefined;
      if (!error.missing) throw error;
      if (!Worktrees.hasGitEntry(source)) return undefined;
      throw new Refusal("Forking a session in a Git repository needs Git, which isn't installed, or isn't on the PATH.");
    }
    if (await Worktrees.isIgnored(source, ['.'])) return undefined;
    const [top, prefix = ''] = found.split(/\r?\n/);
    return { top: path.resolve(top), prefix };
  }

  // Whether folder, or one above it, has a .git, as a repository's checkout does: how to tell
  // that it's in one when there's no git to ask.
  private static hasGitEntry(folder: string): boolean {
    const above = path.dirname(folder);
    return fs.existsSync(path.join(folder, '.git')) || (above !== folder && Worktrees.hasGitEntry(above));
  }

  // Whether git, run in the folder cwd, ignores a path there, given as the last of args,
  // after any options for git check-ignore.
  private static async isIgnored(cwd: string, args: string[]) {
    try {
      await Worktrees.git(cwd, ['check-ignore', '--quiet', ...args]);
      return true;
    } catch (error) {
      // 1 says the path isn't ignored; anything else is a failure.
      if (error instanceof GitError && error.code === 1) return false;
      throw error;
    }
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
    if (await Worktrees.isIgnored(main, ['--no-index', '.claude/worktrees/fork-1'])) return;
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
    const names = new ForkNames();
    while (true) {
      const name = names.next();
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

  // Makes the worktree for make, once the forks before it are made, when source is in a
  // repository.
  private static async create(source: string): Promise<MadeWorktree> {
    if (!fs.existsSync(source)) throw new Refusal(`The session's folder isn't there any more: ${source}`);
    try {
      const worktree = await Worktrees.worktreeOf(source);
      return worktree ? { folder: await Worktrees.copyWorktree(worktree.top, worktree.prefix), from: source } : {};
    } catch (error) {
      if (error instanceof Refusal) throw error;
      throw new Error(`Couldn't fork this session: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    }
  }

  // Adds a worktree for a fork to the repository, with the files of the one at top, as make
  // says, and resolves with the folder at prefix in it.
  private static async copyWorktree(top: string, prefix: string) {
    const main = await Worktrees.mainCheckout(top);
    await Worktrees.leaveOutWorktrees(main);
    const head = await Worktrees.headOf(top);
    const files = await Worktrees.filesCommit(top, head);
    const { folder, branch } = await Worktrees.freeName(main);
    await Worktrees.git(top, ['worktree', 'add', '--quiet', '-b', branch, folder, files]);
    // Back on the session's commit, the files stay as they were in it: uncommitted.
    if (head) await Worktrees.git(folder, ['reset', '--quiet', head]);
    const forked = path.resolve(folder, prefix);
    // git keeps no empty folder, so when the session works in one, the worktree lacks it.
    await fs.promises.mkdir(forked, { recursive: true });
    return forked;
  }
}
