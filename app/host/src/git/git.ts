// git, run for what works in a repository, such as Worktrees: with its own environment and
// errors, and what it says of a worktree and of the repository the worktree belongs to.
import { spawn } from 'node:child_process';
import path from 'node:path';
import type { Environment } from '../interfaces/Environment.ts';
import { GitError } from './gitError.ts';

export class Git {
  // Runs git with args in the folder cwd, with env added to its environment, and resolves
  // with what it printed, trimmed, or rejects with a GitError, whose message is the first
  // line git gave as the reason, short enough for the Fork button's tooltip.
  static run(cwd: string, args: string[], env: Environment = {}) {
    return new Promise<string>((resolve, reject) => {
      const child = spawn('git', args, { cwd, env: { ...Git.environment(), ...env }, windowsHide: true });
      let output = '';
      let errors = '';
      child.stdout.setEncoding('utf8');
      child.stderr.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => (output += chunk));
      child.stderr.on('data', (chunk: string) => (errors += chunk));
      child.on('error', (error: NodeJS.ErrnoException) => reject(new GitError(error.message, undefined, error.code === 'ENOENT')));
      child.on('close', (code) => {
        if (code === 0) resolve(output.trim());
        else reject(new GitError(errors.trim().split(/\r?\n/)[0] || `git ${args[0]} exited with code ${code}`, code ?? undefined));
      });
    });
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

  // Whether the repository that the folder cwd is in has a file at name there, or in the folder of
  // that name, written in capitals or not, as Windows and macOS find it either way. Where there's
  // no repository, or no git, none has.
  static async tracks(cwd: string, name: string) {
    const files = await Git.run(cwd, ['ls-files', '--', `:(icase)${name}`]).catch(() => '');
    return files !== '';
  }

  // Whether git, run in the folder cwd, ignores a path there, given as the last of args,
  // after any options for git check-ignore.
  static async isIgnored(cwd: string, args: string[]) {
    try {
      await Git.run(cwd, ['check-ignore', '--quiet', ...args]);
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
  static async mainCheckout(top: string) {
    const [main] = (await Git.run(top, ['worktree', 'list', '--porcelain'])).split(/\r?\n\r?\n/);
    const lines = main.split(/\r?\n/);
    const folder = lines.find((line) => line.startsWith('worktree '))?.slice('worktree '.length);
    return folder && !lines.includes('bare') ? path.resolve(folder) : top;
  }

  // The commit the worktree at top is checked out at, or '' when its branch has none yet.
  static async headOf(top: string) {
    try {
      return await Git.run(top, ['rev-parse', '--verify', '--quiet', 'HEAD']);
    } catch {
      return '';
    }
  }
}
